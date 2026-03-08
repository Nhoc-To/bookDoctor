const express = require('express');
const session = require('express-session');
const cors = require('cors');
const morgan = require('morgan');
const fileUpload = require('express-fileupload');
const path = require('path');
const app = express();
const port = 3000;

app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
}));

app.use(morgan('combined'));
app.use(express.json());
app.use(fileUpload());
app.use(session({
    secret: 'bimat',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(express.static(path.join(__dirname, '../frontend/pages')));
app.use('/assets',express.static(path.join(__dirname, '../frontend/assets')));
app.use('/partials',express.static(path.join(__dirname, '../frontend/partials')));

const users = require('./routes/users');
const comments = require('./routes/comments');
const doctors = require('./routes/doctors');
const bookings = require('./routes/bookings');
const views = require('./routes/views');
const contacts = require('./routes/contacts');
const viewCounterMiddleware = require('./viewCounter');

app.use(viewCounterMiddleware);
app.use('/api/users', users);
app.use('/api/comments', comments);
app.use('/api/doctors', doctors);
app.use('/api/bookings', bookings);
app.use('/api/views', views);
app.use('/api/contacts', contacts);

app.listen(port, () => {
    console.log(`Server chạy tại http://localhost:${port}`);
});