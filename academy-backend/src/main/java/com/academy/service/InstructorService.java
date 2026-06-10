package com.academy.service;

import com.academy.dto.response.DashboardResponse;
import com.academy.dto.response.PageResponse;
import com.academy.entity.enums.EarningSourceType;

import java.math.BigDecimal;
import java.util.UUID;

public interface InstructorService {

    DashboardResponse.InstructorDashboard getDashboard();

    BigDecimal getTotalEarnings();

    BigDecimal getPendingEarnings();

    BigDecimal getMonthlyEarnings();

    void createEarning(UUID instructorId, UUID courseId, UUID sourceId,
                       EarningSourceType sourceType, BigDecimal amount);
}
