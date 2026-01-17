var express = require('express');
require('dotenv').config();
// --- IGNORE ---
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
const apiUsersRouter = require('./routes/apis/users');

var app = express();
const {expressjwt: jwtMiddleware} = require('express-jwt');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));


app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/api/users', apiUsersRouter);

app.use(jwtMiddleware({
  secret: process.env.JWT_SECRET,
  algorithms: ['HS256']
}).unless({ path: ['/api/users/login', '/api/users/register'] }));

module.exports = app;
