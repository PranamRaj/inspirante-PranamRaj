require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs'); // 🌟 ADDED: For reading file data
const path = require('path'); // 🌟 ADDED: For tracking pathways cleanly
const { User, Event, Registration } = require('./models/schema');

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        await Promise.all([
            User.deleteMany({}),
            Event.deleteMany({}),
            Registration.deleteMany({})
        ]);
        console.log('Cleared existing user, event, and registration data.');

        const hashedAdminPassword = await bcrypt.hash('inspirante2026', 10);
        const hashedStudentPassword = await bcrypt.hash('student123', 10);

       
        const users = [
            { username: 'admin', password: hashedAdminPassword, name: 'Admin', role: 'admin' }
        ];

        
        const studentList = [
            ['Asha Rao', 'asha.rao'],
            ['Ravi Shetty', 'ravi.shetty'],
            ['Meera Nair', 'meera.nair'],
            ['Kiran Bhat', 'kiran.bhat'],
            ['Divya Kamath', 'divya.kamath'],
            ['Suresh Pai', 'suresh.pai'],
            ['Ananya Hegde', 'ananya.hegde'],
            ['Rohan Shenoy', 'rohan.shenoy'],
            ['Nisha Prabhu', 'nisha.prabhu'],
            ['Tejas Mallya', 'tejas.mallya'],
            ['Priya Bangera', 'priya.bangera']
        ];

        for (const [name, username] of studentList) {
            users.push({ username, password: hashedStudentPassword, name, role: 'user' });
        }

        await User.insertMany(users);
        // 🌟 ADDED: Desktop image auto-conversion check
        let seededImage = undefined;
        const imagePath = "C:\\Users\\prana\\OneDrive\\Desktop\\asure.png";
        const alternatePath = "C:\\Users\\prana\\Desktop\\asure.png";

        if (fs.existsSync(imagePath)) {
            console.log('Found asure.png on Desktop! Seeding binary buffer...');
            seededImage = { data: fs.readFileSync(imagePath), contentType: 'image/png' };
        } else if (fs.existsSync(alternatePath)) {
            console.log('Found asure.png on Desktop! Seeding binary buffer...');
            seededImage = { data: fs.readFileSync(alternatePath), contentType: 'image/png' };
        } else {
            console.log('⚠️ asure.png not found on Desktop. Seeding text data only.');
        }

        
        const events = [
            { title: 'Tech Symposium 2026', date: '2026-07-10', venue: 'Main Auditorium', discription:'qwerty', capacity: 120,image: seededImage },
            { title: 'Hackathon', date: '2026-07-15', venue: 'Lab Block C', discription: 'qwerty', capacity: 40,image: seededImage },
            { title: 'Cultural Fest', date: '2026-07-20', venue: 'Open Amphitheatre', discription: 'qwerty', capacity: 300,image: seededImage },
            { title: 'Workshop: React Basics', date: '2026-07-22', venue: 'Seminar Hall 2', discription: 'qwerty', capacity: 30,image: seededImage },
            { title: 'Placement Prep Talk', date: '2026-07-25', venue: 'Main Auditorium', discription: 'qwerty', capacity: 200,image: seededImage }
        ];

        await Event.insertMany(events.map(e => ({ ...e, registrationCount: 0 })));

        console.log('Database Seeding Completed Successfully! 🌱');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
