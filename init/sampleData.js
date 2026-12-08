const sampleData = [
  {
    "title": "Cozy Beachfront Cottage",
    "description": "A peaceful cottage with direct beach access and sunset views.",
    "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    "price": 1200,
    "location": "Goa",
    "country": "India"
  },
  {
    "title": "Modern City Apartment",
    "description": "Stylish apartment in the heart of the city with skyline views.",
    "image": "https://images.unsplash.com/photo-1493809842364-78817add7ffb",
    "price": 1800,
    "location": "Mumbai",
    "country": "India"
  },
  {
    "title": "Mountain Cabin Retreat",
    "description": "A wooden cabin surrounded by mountains and fresh air.",
    "image": "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
    "price": 900,
    "location": "Manali",
    "country": "India"
  },
  {
    "title": "Luxury Villa with Pool",
    "description": "Spacious villa with private pool and garden.",
    "image": "https://images.unsplash.com/photo-1613490493576-7fde63acd811",
    "price": 3500,
    "location": "Udaipur",
    "country": "India"
  },
  {
    "title": "Desert Camp Experience",
    "description": "Stay in a traditional desert tent under the stars.",
    "image": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    "price": 800,
    "location": "Jaisalmer",
    "country": "India"
  },
  {
    "title": "Lake View Apartment",
    "description": "Calm and scenic apartment overlooking the lake.",
    "image": "https://images.unsplash.com/photo-1505691938895-1758d7feb511",
    "price": 1400,
    "location": "Nainital",
    "country": "India"
  },
  {
    "title": "Heritage Haveli Stay",
    "description": "Traditional Rajasthani haveli with royal interiors.",
    "image": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
    "price": 2200,
    "location": "Jaipur",
    "country": "India"
  },
  {
    "title": "Forest Treehouse",
    "description": "Unique treehouse surrounded by lush forest.",
    "image": "https://images.unsplash.com/photo-1505691723518-36a5ac3be353",
    "price": 1600,
    "location": "Wayanad",
    "country": "India"
  },
  {
    "title": "Minimalist Studio",
    "description": "Clean and minimal studio for a peaceful stay.",
    "image": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
    "price": 1000,
    "location": "Bangalore",
    "country": "India"
  },
  {
    "title": "Hilltop Cottage",
    "description": "Cottage with breathtaking hilltop views.",
    "image": "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
    "price": 1300,
    "location": "Darjeeling",
    "country": "India"
  },
  {
    "title": "Riverside Homestay",
    "description": "Relax beside the river in a cozy homestay.",
    "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
    "price": 1100,
    "location": "Rishikesh",
    "country": "India"
  },
  {
    "title": "Urban Loft",
    "description": "Trendy loft with modern interiors.",
    "image": "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5",
    "price": 1700,
    "location": "Delhi",
    "country": "India"
  },
  {
    "title": "Snow View Chalet",
    "description": "Chalet with stunning snowy mountain views.",
    "image": "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66",
    "price": 2000,
    "location": "Shimla",
    "country": "India"
  },
  {
    "title": "Seaside Villa",
    "description": "Luxury villa right next to the sea.",
    "image": "https://images.unsplash.com/photo-1505691938895-1758d7feb511",
    "price": 3000,
    "location": "Alibaug",
    "country": "India"
  },
  {
    "title": "Countryside Farmhouse",
    "description": "Experience village life in a peaceful farmhouse.",
    "image": "https://images.unsplash.com/photo-1464146072230-91cabc968266",
    "price": 900,
    "location": "Punjab",
    "country": "India"
  },
  {
    "title": "Luxury Penthouse",
    "description": "Top-floor penthouse with city views.",
    "image": "https://images.unsplash.com/photo-1507089947368-19c1da9775ae",
    "price": 4000,
    "location": "Hyderabad",
    "country": "India"
  },
  {
    "title": "Backwater Houseboat",
    "description": "Stay on a houseboat in serene backwaters.",
    "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    "price": 2500,
    "location": "Alleppey",
    "country": "India"
  },
  {
    "title": "Cliffside Retreat",
    "description": "Beautiful retreat on a scenic cliff.",
    "image": "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429",
    "price": 2100,
    "location": "Varkala",
    "country": "India"
  },
  {
    "title": "Jungle Safari Lodge",
    "description": "Stay close to wildlife in a jungle lodge.",
    "image": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e",
    "price": 1900,
    "location": "Jim Corbett",
    "country": "India"
  },
  {
    "title": "Island Beach Hut",
    "description": "Simple hut right on a tropical beach.",
    "image": "https://images.unsplash.com/photo-1493558103817-58b2924bce98",
    "price": 1500,
    "location": "Andaman",
    "country": "India"
  },
  {
    "title": "Artistic Boutique Stay",
    "description": "Colorful and artistic boutique hotel.",
    "image": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
    "price": 1600,
    "location": "Pondicherry",
    "country": "India"
  },
  {
    "title": "Tea Estate Bungalow",
    "description": "Colonial bungalow inside tea plantations.",
    "image": "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
    "price": 2200,
    "location": "Munnar",
    "country": "India"
  },
  {
    "title": "City Budget Room",
    "description": "Affordable stay for travelers.",
    "image": "https://images.unsplash.com/photo-1554995207-c18c203602cb",
    "price": 600,
    "location": "Ahmedabad",
    "country": "India"
  },
  {
    "title": "Glass House Stay",
    "description": "Modern glass house surrounded by greenery.",
    "image": "https://images.unsplash.com/photo-1499696010181-4f5a8c7c7e86",
    "price": 2600,
    "location": "Coorg",
    "country": "India"
  },
  {
    "title": "Beachside Hostel",
    "description": "Fun and social hostel near the beach.",
    "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    "price": 500,
    "location": "Goa",
    "country": "India"
  },
  {
    "title": "Luxury Resort Room",
    "description": "Premium room inside a luxury resort.",
    "image": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb",
    "price": 4500,
    "location": "Kerala",
    "country": "India"
  },
  {
    "title": "Studio near Airport",
    "description": "Convenient stay close to airport.",
    "image": "https://images.unsplash.com/photo-1493809842364-78817add7ffb",
    "price": 1100,
    "location": "Chennai",
    "country": "India"
  },
  {
    "title": "Secluded Valley Cabin",
    "description": "Private cabin hidden in a valley.",
    "image": "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
    "price": 1400,
    "location": "Kasol",
    "country": "India"
  },
  {
    "title": "Luxury Desert Villa",
    "description": "Premium villa in desert surroundings.",
    "image": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    "price": 3200,
    "location": "Bikaner",
    "country": "India"
  },
  {
    "title": "City Center Flat",
    "description": "Comfortable flat in city center.",
    "image": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
    "price": 1500,
    "location": "Pune",
    "country": "India"
  }
];

// Seed listings are curated, so they are the ones featured on the homepage.
module.exports = sampleData.map((listing) => ({ ...listing, featured: true }));