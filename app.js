const express = require('express');
const app = express();
const path = require('path');
const mongoose = require('mongoose');
const listing = require('./models/listings.js');
const user = require('./models/user.js');
const comment = require('./models/comment.js');
const engine = require('ejs-mate');
const methodOverride = require('method-override');
const imageLinks = require('./imageLinks.js');
const flash = require('connect-flash');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const { isLoggedIn } = require('./middleware.js');
const { isAuthor } = require('./middleware.js');
const { isCommentAuthor } = require('./middleware.js');
const { saveRedirectUrl } = require('./middleware.js');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const sessionOptions = {
  secret: process.env.SESSION_SECRET,
  // Store sessions in MongoDB so logins survive restarts and redeploys
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URL,
    touchAfter: 24 * 3600
  }),
  resave: false,
  saveUninitialized: true,
  cookie: {
    // Wrapped in new Date() right here:
    expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
    maxAge: 1000 * 60 * 60 * 24 * 3,
    httpOnly: true
  }
};

app.engine('ejs', engine);
app.set('view engine', 'ejs');

// Image helpers available in every view (resized CDN URLs + srcset)
Object.assign(app.locals, require('./utils/images.js'));
const { parseListingFilters, filterUrl, SORTS } = require('./utils/listingFilters.js');
const { sanitizeListing } = require('./utils/listingGuards.js');
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(user.authenticate()));
passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.currentUser = req.user;
  res.locals.currentUserId = req.user ? req.user._id : null;
  res.locals.currentPath = req.path;
  
  let mapKeyStr = process.env.MAP_KEY || '';
  let geoapifyKey = mapKeyStr;
  if (mapKeyStr.includes('apiKey=')) {
     geoapifyKey = mapKeyStr.split('apiKey=')[1].split('&')[0];
  }
  res.locals.mapKey = geoapifyKey;
  
  next();
});

main()
  .then(() => {
    console.log('Connected to MongoDB!')
  })
  .catch(err => console.log(err));

async function main() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGO_URL);
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static('public'));

// Homepage sections: only featured (curated) listings appear here; listings
// created by users still show on All stays. The two sections never overlap.
const LATEST_COUNT = 6;  // hero "Latest stays" board
const RECENT_COUNT = 5;  // "Recently listed" grid (one large card + four small)

app.get('/', async (req, res) => {
  let featured = [];
  try {
    featured = await listing.find({ featured: true }).sort({ _id: -1 }).limit(LATEST_COUNT + RECENT_COUNT);
  } catch (err) {
    console.log(err);
  }
  const latest = featured.slice(0, LATEST_COUNT);
  // Hide "Recently listed" unless there are enough listings to fill it without repeats
  const recent = featured.length >= LATEST_COUNT + RECENT_COUNT ? featured.slice(LATEST_COUNT) : [];
  res.render('home.ejs', { latest, recent });
});

// All stays, with optional search, country, price range and sort (see utils/listingFilters.js)
app.get('/all-listings', async (req, res) => {
  const { filter, sort, state, activeCount } = parseListingFilters(req.query);
  try {
    const [listings, total, countries] = await Promise.all([
      listing.find(filter).sort(sort),
      listing.countDocuments({}),
      listing.distinct('country'),
    ]);
    res.render('allListings.ejs', {
      listings,
      total,
      countries: countries.filter(Boolean).sort((a, b) => a.localeCompare(b)),
      filters: state,
      activeCount,
      filterUrl,
      SORTS,
      pageTitle: state.q ? `Results for ${state.q}` : 'All stays',
    });
  } catch (err) {
    console.error('Error loading listings:', err);
    res.status(500).render('notFound.ejs', { pageTitle: 'Something went wrong' });
  }
});

app.get('/new-listing', isLoggedIn, (req, res) => {
  res.render('newListing.ejs');
});

app.post('/new-listing', isLoggedIn, async (req, res) => {
  // Trim, length-check and blocklist-check on the server; only known fields are kept
  const { data, error } = sanitizeListing(req.body);
  if (error) {
    req.flash('error', error);
    return res.redirect('/new-listing');
  }
  try {
    // Assign a random fallback image if the user left the field empty
    if (!data.image) {
      data.image = imageLinks[Math.floor(Math.random() * imageLinks.length)];
    }
    // Set the owner to the currently logged-in user
    data.owner = req.user._id;
    // Await the DB insert — redirect only happens AFTER the data is saved
    await listing.create(data);
    console.log('Listing added successfully!');
    req.flash('success', 'Your listing is live.');
    res.redirect('/all-listings');
  } catch (err) {
    console.error('Error creating listing:', err);
    req.flash('error', "We couldn't save your listing. Check the fields and try again.");
    res.redirect('/new-listing');
  }
});

app.get('/listings/:id', (req, res) => {
  const { id } = req.params;
  listing.findById(id)
    .populate(
      {
        path: "comments",
        populate: { path: "author" }
      })
    .populate('owner')
    .then((listing) => {
      if (!listing) {
        return res.status(404).render('notFound.ejs', { pageTitle: 'Listing not found' });
      }
      res.render('listingDetails.ejs', { listing, pageTitle: listing.title });
    })
    .catch(err => {
      // Malformed IDs land here; show the 404 page instead of hanging
      console.log(err);
      res.status(404).render('notFound.ejs', { pageTitle: 'Listing not found' });
    });
});

app.post('/listings/:id/comments', 
  isLoggedIn, (req, res) => {
  const { id } = req.params;
  const author = req.user._id; // Get the current user's ID
  req.body.comment.author = author; // Set the author of the comment to the current user's ID
  const newComment = new comment(req.body.comment);
  newComment.save()
    .then((savedComment) => {
      return listing.findByIdAndUpdate(
        id,
        { $push: { comments: savedComment._id } },
        { returnDocument: 'after' }   // fix warning too
      );
    })
    .then((updatedListing) => {
      res.redirect(`/listings/${id}`);
    })
    .catch(err => console.log(err));
});

app.delete('/listings/:id/comments/:commentId', isLoggedIn, isCommentAuthor, (req, res) => {
  const { id, commentId } = req.params;
  comment.findByIdAndDelete(commentId)
    .then(() => {
      return listing.findByIdAndUpdate(id, { $pull: { comments: commentId } });
    })
    .then(() => {
      res.redirect(`/listings/${id}`);
    })
    .catch(err => console.log(err));
});

app.get('/update-listings/:id', isLoggedIn, isAuthor, (req, res) => {
  const { id } = req.params;
  listing.findById(id)
    .then((listing) => {
      res.render('updateListing.ejs', { listing });
    })
    .catch(err => console.log(err));
});

app.put('/update-listings/:id', isLoggedIn, isAuthor, async (req, res) => {
  const { id } = req.params;
  const { data, error } = sanitizeListing(req.body);
  if (error) {
    req.flash('error', error);
    return res.redirect(`/update-listings/${id}`);
  }
  try {
    await listing.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    req.flash('success', 'Listing updated.');
    res.redirect(`/listings/${id}`);
  } catch (err) {
    console.error('Error updating listing:', err);
    req.flash('error', "We couldn't save your changes. Try again.");
    res.redirect(`/update-listings/${id}`);
  }
});

app.delete('/listings/:id', isLoggedIn, isAuthor, (req, res) => {
  const { id } = req.params;
  console.log(`Deleting listing with ID: ${id}`);
  listing.findByIdAndDelete(id)
    .then(() => {
      console.log(`Listing with ID: ${id} deleted successfully!`);
      res.redirect('/all-listings');
    })
    .catch(err => console.log(err));
});

app.get('/new-user', (req, res) => {
  res.render('newUser.ejs');
});

app.post('/new-user', async (req, res, next) => {
  const { username, email, password } = req.body;

  try {
    // Step 1: Check for duplicate username or email FIRST — await it so we block if found
    const existingUser = await user.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      req.flash('error', 'That username or email is already registered. Try logging in instead.');
      return res.redirect('/new-user');
    }

    // Step 2: Register the new user (only reached if no duplicate found)
    const newUser = new user({ username, email });
    const registeredUser = await user.register(newUser, password);
    console.log('User registered successfully!');

    // Step 3: Auto-login the newly registered user
    req.login(registeredUser, (err) => {
      if (err) {
        console.log('Error logging in after registration:', err);
        return next(err); // 'next' is now properly in scope
      }
      req.flash('success', `Welcome to WanderLust, ${username}.`);
      res.redirect('/all-listings');
    });

  } catch (err) {
    console.error('Registration error:', err);
    req.flash('error', err.message || 'Something went wrong during registration.');
    res.redirect('/new-user');
  }
});

app.get('/log-in', (req, res) => {
  res.render('user.ejs');
});

app.post('/log-in',
    saveRedirectUrl,
    passport.authenticate('local', { failureRedirect: '/log-in', failureFlash: true }), 
    (req, res) => {
    let username = req.body.username;
    req.flash('success', `Welcome back, ${username}.`);
    res.redirect(res.locals.redirectTo || '/all-listings');
  });

app.post('/log-out', (req, res, next) => {
  
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash('success', "You're logged out.");
    res.redirect('/all-listings');
  });
});

// Old search URL: search now lives on All stays, so forward old links there
app.get('/search', (req, res) => {
  res.redirect(301, filterUrl(parseListingFilters(req.query).state));

});


app.get('/disclaimer', 
  (req, res) => {
  res.render('disclaimer.ejs');
});

// 404 for any route that didn't match above
app.use((req, res) => {
  res.status(404).render('notFound.ejs', { pageTitle: 'Page not found' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}!`);
});