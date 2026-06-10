package com.academy.config;

import com.academy.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class SchedulerConfig {

    private final NotificationService notificationService;

    @Scheduled(cron = "0 0 2 1 * *")
    public void cleanupOldNotifications() {
        log.info("Cleaning up old notifications...");
        try {
            notificationService.cleanupOldNotifications();
            log.info("Old notifications cleanup completed");
        } catch (Exception e) {
            log.error("Error during notifications cleanup: {}", e.getMessage());
        }
    }
}
