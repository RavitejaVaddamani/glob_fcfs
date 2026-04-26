package com.GLOB.FCFS.services;


import com.GLOB.FCFS.models.FCFSProcess;
import com.GLOB.FCFS.models.ScheduleProcessResult;
import com.GLOB.FCFS.models.ScheduleResult;
import com.GLOB.FCFS.models.ScheduleSummary;
import com.GLOB.FCFS.models.TimelineSegment;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class SchedulerService {

    private List<FCFSProcess> processes = new ArrayList<>();
    private int pidCounter = 1;

    public FCFSProcess addProcess(int bt, int at) {
        if (bt <= 0) {
            throw new IllegalArgumentException("Burst time must be greater than zero");
        }

        if (at < 0) {
            throw new IllegalArgumentException("Arrival time cannot be negative");
        }

        FCFSProcess process = new FCFSProcess(pidCounter++, bt, at);
        processes.add(process);
        return process;
    }

    public List<FCFSProcess> getProcesses() {
        return processes;
    }

    public void clearProcesses() {
        processes.clear();
        pidCounter = 1;
    }

    public ScheduleResult runFCFS() {

        List<TimelineSegment> timeline = new ArrayList<>();
        List<ScheduleProcessResult> processResults = new ArrayList<>();

        List<FCFSProcess> sortedProcesses = new ArrayList<>(processes);
        sortedProcesses.sort(
                Comparator.comparingInt(FCFSProcess::getArrivalTime)
                        .thenComparingInt(FCFSProcess::getPid)
        );

        int currentTime = 0;
        int totalWaitingTime = 0;
        int totalTurnaroundTime = 0;

        for (FCFSProcess p : sortedProcesses) {
            if (currentTime < p.getArrivalTime()) {
                timeline.add(new TimelineSegment("Idle", 0, currentTime, p.getArrivalTime(), true));
                currentTime = p.getArrivalTime();
            }

            int startTime = currentTime;
            int completionTime = startTime + p.getBurstTime();

            timeline.add(new TimelineSegment("P" + p.getPid(), p.getPid(), startTime, completionTime, false));

            ScheduleProcessResult result = new ScheduleProcessResult(
                    p.getPid(),
                    p.getArrivalTime(),
                    p.getBurstTime(),
                    startTime,
                    completionTime
            );
            processResults.add(result);
            totalWaitingTime += result.getWaitingTime();
            totalTurnaroundTime += result.getTurnaroundTime();

            currentTime = completionTime;
        }

        int processCount = processResults.size();
        double averageWaitingTime = processCount == 0 ? 0 : (double) totalWaitingTime / processCount;
        double averageTurnaroundTime = processCount == 0 ? 0 : (double) totalTurnaroundTime / processCount;

        ScheduleSummary summary = new ScheduleSummary(
                processCount,
                currentTime,
                averageWaitingTime,
                averageTurnaroundTime
        );

        return new ScheduleResult(processResults, timeline, summary);
    }
}
