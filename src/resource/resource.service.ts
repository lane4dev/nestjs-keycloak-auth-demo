import { Injectable } from '@nestjs/common';

@Injectable()
export class ResourceService {
  getDashboard(user: any) {
    // 获取用户角色 (Keycloak Token 结构通常在 realm_access.roles 中)
    const roles = user.realm_access?.roles || [];
    const username = user.preferred_username || 'User';

    // 1. 基础数据 (所有人可见)
    const responseData: any = {
      message: `Welcome back, ${username}`,
      timestamp: new Date().toISOString(),
      publicNotice: 'System maintenance scheduled for Sunday 2:00 AM.',
    };

    // 2. 经理 (Manager) 特有数据
    if (roles.includes('realm:manager')) {
      responseData.managerSection = {
        title: 'Executive Summary',
        revenue: '$5,230,000',
        activeProjects: 12,
        pendingApprovals: 5,
        alert: 'Quarterly review meeting is tomorrow.',
      };
    }

    // 3. 开发者 (Developer) 特有数据
    if (roles.includes('realm:developer')) {
      responseData.developerSection = {
        title: 'System Health',
        cpuUsage: '45%',
        memoryUsage: '2.4GB / 8GB',
        lastDeployment: 'Commit a1b2c3d by lane',
        debugMode: true,
      };
    }

    // 4. 管理员 (Admin) - 如果有 realm:admin，可能看到所有或者特殊的
    if (roles.includes('realm:admin')) {
      responseData.adminSection = {
        userCount: 1504,
        systemWarnings: 0,
        actions: ['Restart Server', 'Flush Cache'],
      };
    }

    return responseData;
  }
}
