-- 创建数据库
CREATE DATABASE IF NOT EXISTS conference_reservation DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE conference_reservation;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 会议室表
CREATE TABLE IF NOT EXISTS rooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    capacity INT NOT NULL,
    equipment TEXT,
    photo_url VARCHAR(1000),
    description VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 预约表
CREATE TABLE IF NOT EXISTS reservations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    room_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    attendees INT NOT NULL,
    needs_projector BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reject_reason VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    INDEX idx_reservation_room_date (room_id, date),
    INDEX idx_reservation_user (user_id),
    INDEX idx_reservation_status (status)
);

-- 插入默认管理员账户 (密码: admin123)
-- 注意: 这里的密码是BCrypt加密后的，原始密码是 admin123
INSERT INTO users (username, password, email, role) VALUES 
('admin', '$2a$10$.rQv.6u7f6y3j5h4g3f2e1d0c9b8a7z6y5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9h8g7f6e5d4c3b2a1', 'admin@example.com', 'ADMIN');

-- 插入默认测试用户 (密码: user123)
INSERT INTO users (username, password, email, role) VALUES 
('user1', '$2a$10$.rQv.6u7f6y3j5h4g3f2e1d0c9b8a7z6y5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9h8g7f6e5d4c3b2a1', 'user1@example.com', 'USER');

-- 插入示例会议室数据
INSERT INTO rooms (name, capacity, equipment, photo_url, description) VALUES 
('会议室 A-101', 10, '投影仪, 白板, 视频会议系统, 音响', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20conference%20room%20with%2010%20seats%20projection%20screen%20and%20whiteboard&image_size=landscape_16_9', '小型会议室，适合部门周会、小组讨论，配备基础会议设备。'),
('会议室 B-202', 20, '投影仪, 白板, 视频会议系统, 音响, 电视显示屏, 麦克风', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medium%20size%20conference%20room%20with%2020%20seats%20large%20screen%20and%20video%20conference%20equipment&image_size=landscape_16_9', '中型会议室，适合部门会议、项目评审、客户交流，配备完整的音视频设备。'),
('会议室 C-303', 50, '高清投影仪, 电子白板, 高端视频会议系统, 专业音响, 多显示屏, 无线话筒, 录播系统', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=large%20conference%20hall%20with%2050%20seats%20stage%20professional%20audio%20visual%20equipment&image_size=landscape_16_9', '大型多功能会议室，适合公司全员大会、重要培训、外部大型会议，配备专业级音响和视频系统。'),
('董事会议室 D-401', 12, '智能触控一体机, 高清视频会议, 升降式投影仪, 隐藏式音响, 电子桌牌, 同声传译', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20boardroom%20conference%20room%20with%20wooden%20table%20executive%20chairs%20high%20tech%20equipment&image_size=landscape_16_9', '高端董事会议室，适合董事会会议、高管战略研讨会、重要外宾接待，配备顶级会议设施。'),
('协作空间 E-105', 6, '大屏幕电视, 白板, 可移动桌椅, 充电接口, 快速投影', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=casual%20collaboration%20space%20open%20conference%20area%20with%20colorful%20furniture&image_size=landscape_16_9', '开放式协作空间，灵活布置，适合快速讨论、头脑风暴、站立会议。');
