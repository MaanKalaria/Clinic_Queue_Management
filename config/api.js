require('dotenv').config();

module.exports = {
    API_BASE_URL: process.env.API_BASE_URL || 'https://cmsback.sampaarsh.cloud',
    PORT: process.env.PORT || 3000,
    SESSION_SECRET: process.env.SESSION_SECRET || 'clinic-secret-key'
};