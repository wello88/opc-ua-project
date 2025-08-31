/**
 * PLC Simulator Service
 * Simulates multiple PLCs with dynamic data and automatic on/off cycles
 */

import EventEmitter from "events";
import PlcModel from "../models/Plc.js";
import NodeData from "../models/Node.Data.js";

class PLCSimulator extends EventEmitter {
  constructor(io) {
    super();
    this.io = io;
    this.plcs = new Map();
    this.isRunning = false;
    this.cycleInterval = 1000000; // 10 seconds
    this.dataInterval = 2000000; // 2 seconds for data updates
  }

  /**
   * Initialize PLCs from configuration
   */
  async initializePLCs(plcConfigs) {
    console.log('🏭 Initializing PLC Simulator...');
    
    for (const config of plcConfigs) {
      const plcId = config.name || config.id;
      
      // Create PLC simulation instance
      const plcSim = {
        id: plcId,
        name: config.name || config.id,
        endpoint: config.endpoint,
        status: 'off',
        nodes: config.nodes.map(node => ({
          nodeId: node.id || node.nodeId || node,
          name: node.name || 'Unknown',
          value: this.generateInitialValue(node.name),
          timestamp: new Date(),
          dataType: this.getDataType(node.name)
        })),
        lastToggle: Date.now(),
        isSimulated: true
      };

      this.plcs.set(plcId, plcSim);
      
      // Initialize in database
      await this.initializePLCInDB(plcSim);
      
      console.log(`✅ Initialized simulated PLC: ${plcId} with ${plcSim.nodes.length} nodes`);
    }
    
    console.log(`🎯 Created ${this.plcs.size} simulated PLCs`);
  }

  /**
   * Initialize PLC in database
   */
  async initializePLCInDB(plcSim) {
    try {
      await PlcModel.findOneAndUpdate(
        { plcId: plcSim.id },
        {
          plcId: plcSim.id,
          name: plcSim.name,
          endpoint: plcSim.endpoint,
          status: plcSim.status,
          nodes: plcSim.nodes.map(node => ({
            nodeId: node.nodeId,
            name: node.name,
            value: node.value,
            timestamp: node.timestamp
          }))
        },
        { upsert: true, new: true }
      );
    } catch (error) {
      console.error(`❌ Error initializing PLC ${plcSim.id} in database:`, error.message);
    }
  }

  /**
   * Generate initial value based on node name/type
   */
  generateInitialValue(nodeName) {
    const name = (nodeName || '').toLowerCase();
    
    if (name.includes('temp')) return Math.round((Math.random() * 50 + 20) * 100) / 100; // 20-70°C
    if (name.includes('pressure')) return Math.round((Math.random() * 10 + 1) * 100) / 100; // 1-11 bar
    if (name.includes('speed')) return Math.round(Math.random() * 3000 + 500); // 500-3500 RPM
    if (name.includes('voltage')) return Math.round((Math.random() * 50 + 200) * 10) / 10; // 200-250V
    if (name.includes('current')) return Math.round((Math.random() * 20 + 5) * 100) / 100; // 5-25A
    if (name.includes('power')) return Math.round(Math.random() * 5000 + 1000); // 1000-6000W
    if (name.includes('flow')) return Math.round((Math.random() * 100 + 10) * 100) / 100; // 10-110 L/min
    if (name.includes('level')) return Math.round(Math.random() * 100); // 0-100%
    if (name.includes('vibration')) return Math.round((Math.random() * 5) * 1000) / 1000; // 0-5 mm/s
    if (name.includes('bool') || name.includes('status')) return Math.random() > 0.5;
    
    return Math.round((Math.random() * 100) * 100) / 100; // Default: 0-100
  }

  /**
   * Get data type for realistic simulation
   */
  getDataType(nodeName) {
    const name = (nodeName || '').toLowerCase();
    
    if (name.includes('bool') || name.includes('status') || name.includes('alarm')) return 'boolean';
    if (name.includes('speed') || name.includes('count') || name.includes('level')) return 'integer';
    return 'float';
  }

  /**
   * Generate realistic dynamic value
   */
  generateDynamicValue(node) {
    const name = node.name.toLowerCase();
    const currentValue = node.value;
    let newValue;

    if (node.dataType === 'boolean') {
      // Boolean values change randomly
      newValue = Math.random() > 0.7 ? !currentValue : currentValue;
    } else if (name.includes('temp')) {
      // Temperature: gradual changes ±2°C
      const change = (Math.random() - 0.5) * 4;
      newValue = Math.max(15, Math.min(75, currentValue + change));
      newValue = Math.round(newValue * 100) / 100;
    } else if (name.includes('pressure')) {
      // Pressure: gradual changes ±0.5 bar
      const change = (Math.random() - 0.5) * 1;
      newValue = Math.max(0.5, Math.min(15, currentValue + change));
      newValue = Math.round(newValue * 100) / 100;
    } else if (name.includes('speed')) {
      // Speed: can have bigger variations ±200 RPM
      const change = (Math.random() - 0.5) * 400;
      newValue = Math.max(0, Math.min(4000, currentValue + change));
      newValue = Math.round(newValue);
    } else if (name.includes('voltage')) {
      // Voltage: small variations ±5V
      const change = (Math.random() - 0.5) * 10;
      newValue = Math.max(180, Math.min(260, currentValue + change));
      newValue = Math.round(newValue * 10) / 10;
    } else if (name.includes('current')) {
      // Current: moderate variations ±2A
      const change = (Math.random() - 0.5) * 4;
      newValue = Math.max(0, Math.min(30, currentValue + change));
      newValue = Math.round(newValue * 100) / 100;
    } else if (name.includes('flow')) {
      // Flow: can vary significantly ±10 L/min
      const change = (Math.random() - 0.5) * 20;
      newValue = Math.max(0, Math.min(150, currentValue + change));
      newValue = Math.round(newValue * 100) / 100;
    } else if (name.includes('level')) {
      // Level: gradual changes ±5%
      const change = (Math.random() - 0.5) * 10;
      newValue = Math.max(0, Math.min(100, currentValue + change));
      newValue = Math.round(newValue);
    } else {
      // Default: ±10% variation
      const change = (Math.random() - 0.5) * (currentValue * 0.2);
      newValue = Math.max(0, currentValue + change);
      newValue = Math.round(newValue * 100) / 100;
    }

    return newValue;
  }

  /**
   * Start the simulation
   */
  start() {
    if (this.isRunning) {
      console.log('⚠️ PLC Simulator already running');
      return;
    }

    this.isRunning = true;
    console.log('🚀 Starting PLC Simulator...');

    // Start PLC on/off cycle
    this.statusCycleTimer = setInterval(() => {
      this.cyclePLCStatus();
    }, this.cycleInterval);

    // Start data generation
    this.dataGenerationTimer = setInterval(() => {
      this.generateDataForActivePLCs();
    }, this.dataInterval);

    // Initial status setup - turn on some PLCs
    setTimeout(() => {
      this.initializeRandomPLCStatus();
    }, 1000);

    console.log(`✅ PLC Simulator started - Status cycle: ${this.cycleInterval/1000}s, Data update: ${this.dataInterval/1000}s`);
  }

  /**
   * Stop the simulation
   */
  stop() {
    if (!this.isRunning) return;

    this.isRunning = false;
    
    if (this.statusCycleTimer) {
      clearInterval(this.statusCycleTimer);
      this.statusCycleTimer = null;
    }
    
    if (this.dataGenerationTimer) {
      clearInterval(this.dataGenerationTimer);
      this.dataGenerationTimer = null;
    }

    // Turn off all PLCs
    for (const [plcId, plc] of this.plcs) {
      this.updatePLCStatus(plcId, 'off');
    }

    console.log('🛑 PLC Simulator stopped');
  }

  /**
   * Initialize random PLC status
   */
  initializeRandomPLCStatus() {
    const plcIds = Array.from(this.plcs.keys());
    const numToActivate = Math.ceil(plcIds.length * 0.6); // Activate 60% of PLCs initially

    // Randomly select PLCs to turn on
    const shuffled = plcIds.sort(() => 0.5 - Math.random());
    const toActivate = shuffled.slice(0, numToActivate);

    toActivate.forEach(plcId => {
      this.updatePLCStatus(plcId, 'on');
    });

    console.log(`🎲 Randomly activated ${toActivate.length} PLCs: ${toActivate.join(', ')}`);
  }

  /**
   * Cycle PLC status (turn on/off)
   */
  cyclePLCStatus() {
    const plcIds = Array.from(this.plcs.keys());
    if (plcIds.length === 0) return;

    // Randomly select 1-2 PLCs to toggle
    const numToToggle = Math.min(Math.ceil(Math.random() * 2), plcIds.length);
    const toToggle = [];

    for (let i = 0; i < numToToggle; i++) {
      const randomIndex = Math.floor(Math.random() * plcIds.length);
      const plcId = plcIds[randomIndex];
      if (!toToggle.includes(plcId)) {
        toToggle.push(plcId);
      }
    }

    toToggle.forEach(plcId => {
      const plc = this.plcs.get(plcId);
      const newStatus = plc.status === 'on' ? 'off' : 'on';
      this.updatePLCStatus(plcId, newStatus);
    });

    console.log(`🔄 Status cycle: Toggled ${toToggle.length} PLCs - ${toToggle.join(', ')}`);
  }

  /**
   * Update PLC status
   */
  async updatePLCStatus(plcId, status) {
    const plc = this.plcs.get(plcId);
    if (!plc) return;

    const oldStatus = plc.status;
    plc.status = status;
    plc.lastToggle = Date.now();

    // Update database
    try {
      await PlcModel.updateOne({ plcId }, { status });
    } catch (error) {
      console.error(`❌ Error updating PLC ${plcId} status:`, error.message);
    }

    // Emit status change
    const statusData = { plcId, status, timestamp: new Date() };
    this.io.emit("plc-status", statusData);

    const statusIcon = status === 'on' ? '🟢' : '🔴';
    console.log(`${statusIcon} PLC ${plcId}: ${oldStatus} → ${status}`);
  }

  /**
   * Generate data for active PLCs
   */
  async generateDataForActivePLCs() {
    for (const [plcId, plc] of this.plcs) {
      if (plc.status === 'off') continue;

      // Generate data for each node
      for (const node of plc.nodes) {
        const newValue = this.generateDynamicValue(node);
        const timestamp = new Date();

        // Update node value
        node.value = newValue;
        node.timestamp = timestamp;

        // Save to database
        try {
          await NodeData.create({
            nodeId: node.nodeId,
            device: plc.name,
            value: newValue,
            timestamp
          });

          // Update PLC model
          await PlcModel.updateOne(
            { plcId, "nodes.nodeId": node.nodeId },
            { $set: { "nodes.$.value": newValue, "nodes.$.timestamp": timestamp } }
          );

          // Emit real-time data
          this.io.emit("opcua:data", {
            device: plc.name,
            nodeId: node.nodeId,
            value: newValue,
            timestamp
          });

          this.io.emit("plc-node-update", {
            plcId,
            nodeId: node.nodeId,
            value: newValue,
            timestamp
          });

        } catch (error) {
          console.error(`❌ Error saving data for ${plcId}:${node.nodeId}:`, error.message);
        }
      }
    }
  }

  /**
   * Get simulator status
   */
  getStatus() {
    const activePLCs = Array.from(this.plcs.values()).filter(plc => plc.status === 'on').length;
    return {
      isRunning: this.isRunning,
      totalPLCs: this.plcs.size,
      activePLCs,
      cycleInterval: this.cycleInterval,
      dataInterval: this.dataInterval
    };
  }

  /**
   * Get all PLCs data
   */
  getAllPLCs() {
    return Array.from(this.plcs.values());
  }
}

export default PLCSimulator;
