package com.GLOB.FCFS.models;

public class TimelineSegment {

    private String label;
    private int pid;
    private int startTime;
    private int endTime;
    private int duration;
    private boolean idle;

    public TimelineSegment(String label, int pid, int startTime, int endTime, boolean idle) {
        this.label = label;
        this.pid = pid;
        this.startTime = startTime;
        this.endTime = endTime;
        this.duration = endTime - startTime;
        this.idle = idle;
    }

    public String getLabel() { return label; }
    public int getPid() { return pid; }
    public int getStartTime() { return startTime; }
    public int getEndTime() { return endTime; }
    public int getDuration() { return duration; }
    public boolean isIdle() { return idle; }
}
