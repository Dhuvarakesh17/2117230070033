class PriorityInbox {
  constructor(logger) {
    this.logger = logger;
  }

  async getTopNotifications(limit = 10) {
    try {
      await this.logger.info("backend", "inbox", "Fetching top notifications", {
        limit,
      });

      const mockNotifications = [
        {
          id: "notif_001",
          title: "Placement Drive: Google",
          message: "Google is recruiting for SDE internships",
          type: "placement",
          priority: "high",
          status: "unread",
          timestamp: new Date(Date.now() - 60000).toISOString(),
        },
        {
          id: "notif_002",
          title: "Upcoming Event: Tech Talk",
          message: "AWS Tech Talk - Cloud Computing Fundamentals",
          type: "event",
          priority: "medium",
          status: "unread",
          timestamp: new Date(Date.now() - 120000).toISOString(),
        },
        {
          id: "notif_003",
          title: "Results Published",
          message: "Semester exam results are now available",
          type: "result",
          priority: "high",
          status: "unread",
          timestamp: new Date(Date.now() - 180000).toISOString(),
        },
        {
          id: "notif_004",
          title: "New Placement Update",
          message: "Microsoft is accepting applications",
          type: "placement",
          priority: "high",
          status: "read",
          timestamp: new Date(Date.now() - 300000).toISOString(),
        },
        {
          id: "notif_005",
          title: "Campus Announcement",
          message: "Campus will be closed on Monday",
          type: "announcement",
          priority: "low",
          status: "unread",
          timestamp: new Date(Date.now() - 600000).toISOString(),
        },
      ];

      const sorted = this._prioritizNotifications(mockNotifications);
      const top = sorted.slice(0, limit);

      await this.logger.info(
        "backend",
        "inbox",
        "Top notifications retrieved",
        {
          total: top.length,
          unread: top.filter((n) => n.status === "unread").length,
        },
      );

      return top;
    } catch (error) {
      await this.logger.error(
        "backend",
        "inbox",
        `Error fetching notifications: ${error.message}`,
      );
      throw error;
    }
  }

  _prioritizNotifications(notifications) {
    const priorityMap = { high: 1, medium: 2, low: 3 };

    return notifications.sort((a, b) => {
      // Prioritize unread first
      if (a.status !== b.status) {
        return a.status === "unread" ? -1 : 1;
      }

      // Then by priority
      if (a.priority !== b.priority) {
        return priorityMap[a.priority] - priorityMap[b.priority];
      }

      // Then by recency
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
  }
}

module.exports = PriorityInbox;
