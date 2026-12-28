const Tea = require("../models/tea");
const multer = require("multer");

// check authorization
const checkAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  const userpass = auth.split(" ")[1];
  const text = Buffer.from(userpass, "base64").toString("ascii");

  const username = text.split(":")[0];
  const adminPassword = text.split(":")[1];

  if (
    username === process.env.API_USER &&
    adminPassword === process.env.API_PASSWORD
  ) {
    return next();
  } else {
    return res.json("Access Denied.");
  }
};

// upload Image
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads");
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});

const uploadImg = multer({ storage: storage }).single("image");

// POST tea
const newTea = async (req, res) => {
  // check if tea already exists in db
  let data;
  try {
    data = await Tea.findOne({ name: req.body.name });
  } catch (err) {
    return res.json(`Something went wrong, please try again. ${err}`);
  }
  if (data) return res.json(`${req.body.name} tea already exists.`);

  // if tea not in db, add it
  const newTea = new Tea({
    name: req.body.name,
    image: req.file ? req.file.path : "upload/green.png",
    description: req.body.description,
    keywords: req.body.keywords,
    origin: req.body.origin,
    brew_time: req.body.brew_time,
    temperature: req.body.temperature,
  });

  // save to database
  try {
    await newTea.save();
  } catch (err) {
    return res.json("Something is wrong. Please check.");
  }
  return res.json("New tea is created.");
};

// GET all teas
const getAllTea = async (req, res) => {
  try {
    const data = await Tea.find({});
    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.json("Something is wrong. Please contact admin.");
  }
};

// DELETE teas
const deleteAllTea = async (req, res) => {
  try {
    await Tea.deleteMany({});
    return res.json("All tea are deleted successfully... T^T");
  } catch (err) {
    return res.json("Something's wrong. Deletion failed.");
  }
};

// GET 1 tea
const getOneTea = async (req, res) => {
  const name = req.params.name;
  const data = await Tea.findOne({ name: name }).catch(() => null);
  if (!data) return res.json(`Cannot find the ${name} tea...`);
  return res.json(data);
};

// POST 1 tea comment
const newComment = async (req, res) => {
  const name = req.params.name;
  const newComment = req.body.comment;

  const comment = {
    text: newComment,
    date: new Date(),
  };

  // find the tea object
  const data = await Tea.findOne({ name: name }).catch(() => null);
  if (!data || !newComment) {
    return res.json(`Comment fail. ${name} tea doesn't exist.`);
  }

  try {
    // add to comments array of the tea object
    data.comments.push(comment);

    // save changes to db
    await data.save();
    return res.json(data);
  } catch (err) {
    return res.json("Something's wrong. Please contact admin.");
  }
};

// DELETE 1 tea
const deleteOneTea = async (req, res) => {
  const name = req.params.name;
  try {
    const data = await Tea.deleteOne({ name: name });
    if (data.deletedCount === 0)
      return res.json(`${name} Tea doesn't exist in the first place.`);
    return res.json(`Goodbye. ${name} tea is deleted.`);
  } catch (err) {
    return res.json(`Something went wrong, please try again. ${err}`);
  }
};

// export controller
module.exports = {
  getAllTea,
  uploadImg,
  newTea,
  deleteAllTea,
  getOneTea,
  newComment,
  deleteOneTea,
  checkAuth,
};
