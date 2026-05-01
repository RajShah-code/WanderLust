//check if user is logged in
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectTo = req.originalUrl; // Store the original URL in the session
    req.flash('error', 'You must be Logged in first!');
    return res.redirect('/log-in');
  }
  next();
};

//save the original URL in the locals before redirecting to login
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectTo) {
        res.locals.redirectTo = req.session.redirectTo;
    }
    next();
};

//check if user is the actual owner of the listing
module.exports.isAuthor = async (req, res, next) => {
  const { id } = req.params;
  if (!req.isAuthenticated()) {
    req.flash('error', 'You must be Logged in first!');
    return res.redirect('/log-in');
  }
  try {
    const listingModel = require('./models/listings.js');
    const foundListing = await listingModel.findById(id);
    if (!foundListing) {
      req.flash('error', 'Listing not found!');
      return res.redirect('/all-listings');
    }
    if (foundListing.owner.toString() !== req.user._id.toString()) {
      req.flash('error', 'You do not have permission to do that!');
      return res.redirect(`/listings/${id}`);
    }
    next();
  } catch (err) {
    console.log(err);
    req.flash('error', 'Something went wrong!');
    res.redirect('/all-listings');
  }
};

//check if user is the author of the comment
module.exports.isCommentAuthor = async (req, res, next) => {
    const { id, commentId } = req.params;
    if (!req.isAuthenticated()) {
        req.flash('error', 'You must be Logged in first!');
        return res.redirect('/log-in');
    }
    try {
        const commentModel = require('./models/comment.js');
        const foundComment = await commentModel.findById(commentId);
        if (!foundComment) {
            req.flash('error', 'Comment not found!');
            return res.redirect(`/listings/${id}`);
        }
        if (foundComment.author.toString() !== req.user._id.toString()) {
            req.flash('error', 'You do not have permission to delete this comment!');
            return res.redirect(`/listings/${id}`);
        }
        next();
    } catch (err) {
        console.log(err);
        req.flash('error', 'Something went wrong!');
        res.redirect(`/listings/${id}`);
    }
};