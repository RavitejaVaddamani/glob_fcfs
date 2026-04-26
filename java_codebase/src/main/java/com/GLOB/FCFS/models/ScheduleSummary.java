package com.GLOB.FCFS.models;

public class ScheduleSummary {

    private int processCount;
    private int totalTime;
    private double averageWaitingTime;
    private double averageTurnaroundTime;

    public ScheduleSummary(int processCount, int totalTime, double averageWaitingTime, double averageTurnaroundTime) {
        this.processCount = processCount;
        this.totalTime = totalTime;
        this.averageWaitingTime = averageWaitingTime;
        this.averageTurnaroundTime = averageTurnaroundTime;
    }

    public int getProcessCount() { return processCount; }
    public int getTotalTime() { return totalTime; }
    public double getAverageWaitingTime() { return averageWaitingTime; }
    public double getAverageTurnaroundTime() { return averageTurnaroundTime; }
}
