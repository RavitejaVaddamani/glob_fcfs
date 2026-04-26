package com.GLOB.FCFS.models;

public class ScheduleProcessResult {

    private int pid;
    private int arrivalTime;
    private int burstTime;
    private int startTime;
    private int completionTime;
    private int waitingTime;
    private int turnaroundTime;

    public ScheduleProcessResult(int pid, int arrivalTime, int burstTime, int startTime, int completionTime) {
        this.pid = pid;
        this.arrivalTime = arrivalTime;
        this.burstTime = burstTime;
        this.startTime = startTime;
        this.completionTime = completionTime;
        this.turnaroundTime = completionTime - arrivalTime;
        this.waitingTime = startTime - arrivalTime;
    }

    public int getPid() { return pid; }
    public int getArrivalTime() { return arrivalTime; }
    public int getBurstTime() { return burstTime; }
    public int getStartTime() { return startTime; }
    public int getCompletionTime() { return completionTime; }
    public int getWaitingTime() { return waitingTime; }
    public int getTurnaroundTime() { return turnaroundTime; }
}
