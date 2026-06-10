package com.academy.service;

import com.academy.dto.response.DashboardResponse;

public interface AdminService {

    DashboardResponse.AdminDashboard getDashboard();

    Object getAnalytics(String period);

    Object getReports(String type);
}
