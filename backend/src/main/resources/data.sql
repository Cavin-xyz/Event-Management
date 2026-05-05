-- Seed data for Caraxes 2026
-- Events are inserted on startup. Admin user is seeded via DataInitializer.java

-- Sample Events (only insert if events table is empty)
INSERT INTO events (title, description, image, date, time, location, ticket_price, total_seats, available_seats, created_at)
SELECT * FROM (VALUES
    ('Code Clash', 'Test your logical thinking and coding skills.', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800', DATE '2026-03-15', '11:00 AM', 'Lab 1 & 2', 0.00, 150, 150, NOW()),
    ('Hackathon', 'Build innovative real-world solutions under pressure.', 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800', DATE '2026-03-15', '11:00 AM', 'Innovation Lab', 250.00, 200, 200, NOW()),
    ('Paper Presentation', 'Showcase your research and technical communication skills.', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', DATE '2026-03-15', '11:00 AM', 'Seminar Hall', 100.00, 100, 100, NOW()),
    ('Treasure Hunt', 'Follow the clues, solve the riddles.', 'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?w=800', DATE '2026-03-16', '11:00 AM', 'Campus Wide', 50.00, 300, 300, NOW()),
    ('Quiz Mania', 'Test your knowledge across various domains.', 'https://images.unsplash.com/photo-1534330207226-e13fa1536326?w=800', DATE '2026-03-16', '11:00 AM', 'Mini Auditorium', 0.00, 250, 250, NOW()),
    ('Debugging Battle', 'Find and squash the most complex bugs.', 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800', DATE '2026-03-15', '02:00 PM', 'Lab 3', 0.00, 100, 100, NOW()),
    ('Web Design', 'Craft the most beautiful and responsive web interfaces.', 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=800', DATE '2026-03-16', '10:00 AM', 'Lab 4', 0.00, 120, 120, NOW()),
    ('E-Sports', 'Compete in high-octane gaming tournaments.', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800', DATE '2026-03-16', '01:00 PM', 'Main Auditorium', 150.00, 200, 200, NOW())
) AS v(title, description, image, date, time, location, ticket_price, total_seats, available_seats, created_at)
WHERE NOT EXISTS (SELECT 1 FROM events LIMIT 1);
