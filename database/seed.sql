INSERT INTO users (id, username, email, password_hash, avatar_url, bio) VALUES
('11111111-1111-1111-1111-111111111111', 'arjun_dev', 'arjun@syncspace.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.6E.0zP0X9H/9k.m5Z7X6Y5W4V3U2', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun', 'Senior Full-Stack Architect'),
('22222222-2222-2222-2222-222222222222', 'priya_ux', 'priya@syncspace.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.6E.0zP0X9H/9k.m5Z7X6Y5W4V3U2', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya', 'Product Designer & Researcher'),
('33333333-3333-3333-3333-333333333333', 'rahul_ops', 'rahul@syncspace.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.6E.0zP0X9H/9k.m5Z7X6Y5W4V3U2', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul', 'Cloud & DevOps Lead');

INSERT INTO meetings (id, meeting_code, title, description, host_id, status, scheduled_at, started_at, ended_at) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'SYNC-8842', 'Q4 Architecture & WebRTC Scaling', 'Reviewing TURN server topology and SFU migration roadmap.', '11111111-1111-1111-1111-111111111111', 'ended', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days' + INTERVAL '45 minutes'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'SYNC-9910', 'Design System & Glassmorphism Review', 'Finalizing dark navy palette and meeting room controls.', '22222222-2222-2222-2222-222222222222', 'active', NOW(), NOW(), NULL),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'SYNC-4501', 'Sprint 14 Demo & CodeAlpha Submission', 'Live walkthrough of SyncSpace real-time collaboration suite.', '11111111-1111-1111-1111-111111111111', 'scheduled', NOW() + INTERVAL '1 day', NULL, NULL);

INSERT INTO meeting_participants (meeting_id, user_id, role, is_active) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'host', FALSE),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'participant', FALSE),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'host', TRUE);

INSERT INTO messages (meeting_id, sender_id, content) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Welcome everyone! Let us review the whiteboard wireframes.'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Sounds great, sharing my screen in a second.');

INSERT INTO whiteboard_sessions (meeting_id, strokes_json) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '[]'::jsonb);

INSERT INTO meeting_history (meeting_id, user_id, duration_seconds, attended_at) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 2700, NOW() - INTERVAL '2 days'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 2550, NOW() - INTERVAL '2 days');
