require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');

const seedData = async () => {
  try {
    await connectDB();

    await Application.deleteMany({});
    await Job.deleteMany({});
    await User.deleteMany({});

    const recruiter = await User.create({
      name: 'Aarav Mehta',
      email: 'recruiter@hirepulse.dev',
      password: 'password123',
      role: 'recruiter',
      companyName: 'TechNova Solutions',
      companyWebsite: 'https://technova.example.com',
      companyDescription:
        'A fast-growing cloud & AI product engineering company building developer tools.',
      location: 'Bengaluru, India',
    });

    const seeker = await User.create({
      name: 'Priya Sharma',
      email: 'seeker@hirepulse.dev',
      password: 'password123',
      role: 'seeker',
      headline: 'Full Stack MERN Developer',
      bio: 'Passionate Computer Science graduate skilled in React, Node.js, Express, and MongoDB.',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'Tailwind CSS'],
      experienceYears: 1,
      location: 'Bengaluru, India',
      portfolioUrl: 'https://github.com/priyasharma-dev',
    });

    const jobs = await Job.insertMany([
      {
        title: 'Full Stack MERN Developer',
        company: 'TechNova Solutions',
        location: 'Bengaluru, India',
        jobType: 'Full-time',
        workMode: 'Hybrid',
        experienceLevel: 'Fresher',
        salaryMin: 600000,
        salaryMax: 950000,
        description:
          'We are looking for a motivated Full Stack MERN Developer to build scalable web applications, design RESTful APIs, and collaborate with our product design team.',
        requirements: [
          'Strong fundamentals in JavaScript (ES6+), React.js, and Node.js',
          'Hands-on experience with Express.js and MongoDB/Mongoose',
          'Understanding of REST APIs, JWT authentication, and Git',
        ],
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript'],
        recruiter: recruiter._id,
        viewsCount: 42,
      },
      {
        title: 'Frontend React Engineer',
        company: 'PixelCraft Studio',
        location: 'Remote',
        jobType: 'Full-time',
        workMode: 'Remote',
        experienceLevel: 'Junior (1-2 yrs)',
        salaryMin: 700000,
        salaryMax: 1100000,
        description:
          'Join our remote-first frontend team to craft responsive, accessible, and high-performance user interfaces using React and modern CSS.',
        requirements: [
          '1+ year of experience building production React applications',
          'Proficiency in state management, hooks, and responsive design',
          'Experience integrating RESTful APIs',
        ],
        skills: ['React', 'JavaScript', 'Tailwind CSS', 'HTML', 'CSS'],
        recruiter: recruiter._id,
        viewsCount: 65,
      },
      {
        title: 'Backend Node.js Developer',
        company: 'CloudScale Systems',
        location: 'Hyderabad, India',
        jobType: 'Full-time',
        workMode: 'On-site',
        experienceLevel: 'Mid-Level (3-5 yrs)',
        salaryMin: 1200000,
        salaryMax: 1800000,
        description:
          'Design and maintain high-throughput microservices, optimize MongoDB aggregations, and ensure API security and reliability.',
        requirements: [
          '3+ years of backend development in Node.js and Express',
          'Deep understanding of MongoDB indexing and schema design',
          'Experience with Docker and CI/CD pipelines',
        ],
        skills: ['Node.js', 'Express', 'MongoDB', 'Docker', 'REST API'],
        recruiter: recruiter._id,
        viewsCount: 31,
      },
      {
        title: 'Software Engineering Intern',
        company: 'TechNova Solutions',
        location: 'Pune, India',
        jobType: 'Internship',
        workMode: 'Hybrid',
        experienceLevel: 'Fresher',
        salaryMin: 240000,
        salaryMax: 360000,
        description:
          '6-month paid internship with a pre-placement offer (PPO) opportunity. Work alongside senior engineers on live MERN stack features.',
        requirements: [
          'Final-year B.Tech/BCA/MCA student or recent graduate',
          'Knowledge of React, Node.js, and basic data structures',
        ],
        skills: ['React', 'Node.js', 'JavaScript', 'Git'],
        recruiter: recruiter._id,
        viewsCount: 88,
      },
      {
        title: 'UI/UX & Frontend Developer',
        company: 'FinFlow Labs',
        location: 'Mumbai, India',
        jobType: 'Contract',
        workMode: 'Remote',
        experienceLevel: 'Junior (1-2 yrs)',
        salaryMin: 500000,
        salaryMax: 800000,
        description:
          'Translate Figma wireframes into clean React components for our personal finance analytics dashboard.',
        requirements: [
          'Portfolio demonstrating responsive web UI design',
          'Solid experience with React and CSS Grid/Flexbox',
        ],
        skills: ['React', 'Figma', 'CSS', 'JavaScript'],
        recruiter: recruiter._id,
        viewsCount: 19,
      },
    ]);

    console.log('Seed completed successfully!');
    console.log(`Created ${jobs.length} jobs.`);
    console.log('Demo Recruiter -> email: recruiter@hirepulse.dev | password: password123');
    console.log('Demo Seeker    -> email: seeker@hirepulse.dev    | password: password123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
