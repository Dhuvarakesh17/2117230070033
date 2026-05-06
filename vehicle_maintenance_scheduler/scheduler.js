class VehicleScheduler {
  constructor(logger) {
    this.logger = logger;
  }

  async getVehicles() {
    try {
      const response = await fetch('http://20.207.122.201/evaluation-service/vehicles', {
        headers: {
          'Authorization': `Bearer ${process.env.LOG_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch vehicles: ${response.status}`);
      }

      const data = await response.json();
      return data.vehicles || [];
    } catch (error) {
      await this.logger.error('backend', 'scheduler', `Failed to fetch vehicles: ${error.message}`);
      throw error;
    }
  }

  async getDepots() {
    try {
      const response = await fetch('http://20.207.122.201/evaluation-service/depots', {
        headers: {
          'Authorization': `Bearer ${process.env.LOG_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch depots: ${response.status}`);
      }

      const data = await response.json();
      return data.depots || [];
    } catch (error) {
      await this.logger.error('backend', 'scheduler', `Failed to fetch depots: ${error.message}`);
      throw error;
    }
  }

  knapSack01(vehicles, capacity) {
    const n = vehicles.length;
    const dp = Array(capacity + 1).fill(0);

    for (let i = 0; i < n; i++) {
      for (let w = capacity; w >= vehicles[i].estimated_time; w--) {
        const value = dp[w - vehicles[i].estimated_time] + vehicles[i].operational_impact;
        dp[w] = Math.max(dp[w], value);
      }
    }

    const selected = [];
    let remainingCapacity = capacity;

    for (let i = n - 1; i >= 0 && remainingCapacity > 0; i--) {
      const value = dp[remainingCapacity];
      const prevValue = remainingCapacity >= vehicles[i].estimated_time 
        ? dp[remainingCapacity - vehicles[i].estimated_time] 
        : 0;

      if (value !== prevValue && remainingCapacity >= vehicles[i].estimated_time) {
        selected.push(vehicles[i]);
        remainingCapacity -= vehicles[i].estimated_time;
      }
    }

    return {
      selectedVehicles: selected,
      totalTime: capacity - remainingCapacity,
      totalImpact: dp[capacity],
      remainingCapacity,
    };
  }

  async scheduleVehicles(mechanicHours) {
    await this.logger.info(
      'backend',
      'scheduler',
      `Scheduling vehicles with ${mechanicHours} mechanic hours`,
      { mechanicHours }
    );

    const vehicles = await this.getVehicles();

    if (!vehicles || vehicles.length === 0) {
      await this.logger.error('backend', 'scheduler', 'No vehicles available for scheduling');
      throw new Error('No vehicles available');
    }

    const result = this.knapSack01(vehicles, mechanicHours);

    await this.logger.info(
      'backend',
      'scheduler',
      'Vehicle scheduling completed',
      {
        totalSelected: result.selectedVehicles.length,
        totalTime: result.totalTime,
        totalImpact: result.totalImpact,
      }
    );

    return result;
  }
}

module.exports = VehicleScheduler;
