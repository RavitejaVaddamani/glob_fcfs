package com.GLOB.FCFS.controller;

import com.GLOB.FCFS.models.FCFSProcess;
import com.GLOB.FCFS.models.ScheduleResult;
import com.GLOB.FCFS.services.SchedulerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin
@RequestMapping(value = "/glob")
public class ProcessController {

    private final SchedulerService service;

    public ProcessController(SchedulerService service) {
        this.service = service;
    }

    @PostMapping("/add")
    public FCFSProcess add(@RequestBody Map<String, Integer> data) {
        return service.addProcess(data.get("burstTime"), data.get("arrivalTime"));
    }

    @GetMapping("/processes")
    public List<FCFSProcess> getAll() {
        return service.getProcesses();
    }

    @GetMapping("/fcfs")
    public ScheduleResult runFCFS() {
        return service.runFCFS();
    }

    @DeleteMapping("/clear")
    public void clear() {
        service.clearProcesses();
    }
}
