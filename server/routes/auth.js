const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');

const router = express.Router();

// POST /signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if email already exists using parameterized query
    db.get(
      'SELECT id FROM users WHERE email = ?',
      [email],
      async (err, existingUser) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({
            success: false,
            message: 'Signup failed'
          });
        }

        // If user already exists, return error
        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: 'User already exists'
          });
        }

        // Hash password using bcrypt
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user into database using parameterized query
        db.run(
          'INSERT INTO users (email, password) VALUES (?, ?)',
          [email, hashedPassword],
          function (err) {
            if (err) {
              console.error('Database error:', err);
              return res.status(500).json({
                success: false,
                message: 'Signup failed'
              });
            }

            res.status(201).json({
              success: true,
              message: 'Signup successful'
            });
          }
        );
      }
    );
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Signup failed'
    });
  }
});

// POST /login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Fetch user from database using parameterized query
    db.get(
      'SELECT id, password FROM users WHERE email = ?',
      [email],
      async (err, user) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({
            success: false,
            message: 'Login failed'
          });
        }

        if (!user) {
          return res.status(401).json({
            success: false,
            message: 'Invalid username or password'
          });
        }

        // Compare password using bcrypt
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
          return res.status(401).json({
            success: false,
            message: 'Invalid username or password'
          });
        }

        // Update streak
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        db.get(
          'SELECT current_streak, last_login_date, max_streak FROM users WHERE id = ?',
          [user.id],
          (err, streakData) => {
            if (err) {
              console.error('Streak query error:', err);
              return res.status(500).json({
                success: false,
                message: 'Login failed'
              });
            }

            let currentStreak = streakData ? streakData.current_streak || 0 : 0;
            let maxStreak = streakData ? streakData.max_streak || 0 : 0;
            const lastLogin = streakData ? streakData.last_login_date : null;

            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastLogin === yesterdayStr) {
              currentStreak += 1;
            } else if (lastLogin !== today) {
              currentStreak = 1;
            }

            if (currentStreak > maxStreak) {
              maxStreak = currentStreak;
            }

            db.run(
              'UPDATE users SET current_streak = ?, last_login_date = ?, max_streak = ? WHERE id = ?',
              [currentStreak, today, maxStreak, user.id],
              (err) => {
                if (err) {
                  console.error('Streak update error:', err);
                  return res.status(500).json({
                    success: false,
                    message: 'Login failed'
                  });
                }

                res.status(200).json({
                  success: true,
                  message: 'Login successful',
                  user: { id: user.id, name: user.name, username: user.username },
                  streak: {
                    current: currentStreak,
                    max: maxStreak
                  }
                });
              }
            );
          }
        );
      }
    );
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

module.exports = router;