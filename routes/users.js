var express = require('express');
var router = express.Router();

router.get('/register', async (req, res) => {
  // Return html page
  res.sendFile('../public/register.html', { root: process.cwd() });
});
module.exports = router;
