package com.GLOB.FCFS.models;


public class FCFSProcess {

    private int pid;
    private int burstTime;
    private int arrivalTime;
    private String state;

    public FCFSProcess(int pid, int bt, int at) {
        this.pid = pid;
        this.burstTime = bt;
        this.arrivalTime = at;
        this.state = "NEW";
    }

    public int getPid() { return pid; }
    public int getBurstTime() { return burstTime; }
    public int getArrivalTime() { return arrivalTime; }
    public String getState() { return state; }

    public void setState(String state) { this.state = state; }

    public void setPid(int pid) {
        this.pid = pid;
    }

    public void setBurstTime(int burstTime) {
        this.burstTime = burstTime;
    }

    public void setArrivalTime(int arrivalTime) {
        this.arrivalTime = arrivalTime;
    }
}
