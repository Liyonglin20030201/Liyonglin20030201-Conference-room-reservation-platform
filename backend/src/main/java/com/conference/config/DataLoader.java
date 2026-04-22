package com.conference.config;

import com.conference.entity.Room;
import com.conference.entity.User;
import com.conference.repository.RoomRepository;
import com.conference.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setEmail("admin@example.com");
            admin.setRole("ADMIN");
            userRepository.save(admin);

            User user = new User();
            user.setUsername("user");
            user.setPassword(passwordEncoder.encode("user123"));
            user.setEmail("user@example.com");
            user.setRole("USER");
            userRepository.save(user);

            System.out.println("========================================");
            System.out.println("Default users created:");
            System.out.println("  Admin: username='admin', password='admin123'");
            System.out.println("  User:  username='user',  password='user123'");
            System.out.println("========================================");
        }

        if (roomRepository.count() == 0) {
            Room room1 = new Room();
            room1.setName("会议室 A-101");
            room1.setCapacity(10);
            room1.setEquipment("投影仪, 白板, 视频会议系统, 音响");
            room1.setPhotoUrl("https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20conference%20room%20with%2010%20seats%20projection%20screen%20and%20whiteboard&image_size=landscape_16_9");
            room1.setDescription("小型会议室，适合部门周会、小组讨论，配备基础会议设备。");
            roomRepository.save(room1);

            Room room2 = new Room();
            room2.setName("会议室 B-202");
            room2.setCapacity(20);
            room2.setEquipment("投影仪, 白板, 视频会议系统, 音响, 电视显示屏, 麦克风");
            room2.setPhotoUrl("https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medium%20size%20conference%20room%20with%2020%20seats%20large%20screen%20and%20video%20conference%20equipment&image_size=landscape_16_9");
            room2.setDescription("中型会议室，适合部门会议、项目评审、客户交流，配备完整的音视频设备。");
            roomRepository.save(room2);

            Room room3 = new Room();
            room3.setName("会议室 C-303");
            room3.setCapacity(50);
            room3.setEquipment("高清投影仪, 电子白板, 高端视频会议系统, 专业音响, 多显示屏, 无线话筒, 录播系统");
            room3.setPhotoUrl("https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=large%20conference%20hall%20with%2050%20seats%20stage%20professional%20audio%20visual%20equipment&image_size=landscape_16_9");
            room3.setDescription("大型多功能会议室，适合公司全员大会、重要培训、外部大型会议，配备专业级音响和视频系统。");
            roomRepository.save(room3);

            Room room4 = new Room();
            room4.setName("董事会议室 D-401");
            room4.setCapacity(12);
            room4.setEquipment("智能触控一体机, 高清视频会议, 升降式投影仪, 隐藏式音响, 电子桌牌, 同声传译");
            room4.setPhotoUrl("https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20boardroom%20conference%20room%20with%20wooden%20table%20executive%20chairs%20high%20tech%20equipment&image_size=landscape_16_9");
            room4.setDescription("高端董事会议室，适合董事会会议、高管战略研讨会、重要外宾接待，配备顶级会议设施。");
            roomRepository.save(room4);

            Room room5 = new Room();
            room5.setName("协作空间 E-105");
            room5.setCapacity(6);
            room5.setEquipment("大屏幕电视, 白板, 可移动桌椅, 充电接口, 快速投影");
            room5.setPhotoUrl("https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=casual%20collaboration%20space%20open%20conference%20area%20with%20colorful%20furniture&image_size=landscape_16_9");
            room5.setDescription("开放式协作空间，灵活布置，适合快速讨论、头脑风暴、站立会议。");
            roomRepository.save(room5);

            System.out.println("========================================");
            System.out.println("Default rooms created (5 rooms)");
            System.out.println("========================================");
        }
    }
}
