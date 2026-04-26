package com.GLOB.FCFS.models;

import java.util.List;

public class ScheduleResult {

    private List<ScheduleProcessResult> processes;
    private List<TimelineSegment> timeline;
    private ScheduleSummary summary;

    public ScheduleResult(List<ScheduleProcessResult> processes, List<TimelineSegment> timeline, ScheduleSummary summary) {
        this.processes = processes;
        this.timeline = timeline;
        this.summary = summary;
    }

    public List<ScheduleProcessResult> getProcesses() { return processes; }
    public List<TimelineSegment> getTimeline() { return timeline; }
    public ScheduleSummary getSummary() { return summary; }
}
