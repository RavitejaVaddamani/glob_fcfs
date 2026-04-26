import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { timeout } from 'rxjs';

interface ProcessItem {
  pid: number;
  burstTime: number;
  arrivalTime: number;
  state: string;
}

interface TimelineSegment {
  label: string;
  pid: number;
  startTime: number;
  endTime: number;
  duration: number;
  idle: boolean;
}

interface ScheduleProcessResult {
  pid: number;
  arrivalTime: number;
  burstTime: number;
  startTime: number;
  completionTime: number;
  waitingTime: number;
  turnaroundTime: number;
}

interface ScheduleSummary {
  processCount: number;
  totalTime: number;
  averageWaitingTime: number;
  averageTurnaroundTime: number;
}

interface ScheduleResult {
  processes: ScheduleProcessResult[];
  timeline: TimelineSegment[];
  summary: ScheduleSummary;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnDestroy {

  bt: number | null = null;
  at: number | null = null;

  processes: ProcessItem[] = [];
  schedule: ScheduleResult | null = null;
  isSaving = false;
  isSimulating = false;
  simulatedTime = 0;
  errorMessage = '';
  private simulationTimer: number | null = null;

  readonly API = '/glob';
  readonly tickDuration = 450;
  private readonly requestTimeout = 4000;

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  addProcess() {
    if (!this.isValidProcess()) {
      this.errorMessage = 'Enter a burst time above 0 and an arrival time of 0 or more.';
      return;
    }

    const burstTime = this.bt || 0;
    const arrivalTime = this.at || 0;
    const optimisticProcess: ProcessItem = {
      pid: this.nextProcessId(),
      burstTime,
      arrivalTime,
      state: 'NEW'
    };

    this.isSaving = true;
    this.errorMessage = '';
    this.bt = null;
    this.at = null;
    this.resetSimulation();
    this.schedule = null;
    this.processes = [...this.processes, optimisticProcess];

    this.http.post<ProcessItem>(this.API + "/add", {
      burstTime,
      arrivalTime
    }).pipe(timeout(this.requestTimeout)).subscribe({
      next: process => {
        this.processes = this.processes.map(item => item.pid === optimisticProcess.pid ? process : item);
        this.isSaving = false;
      },
      error: error => {
        this.isSaving = false;
        this.processes = this.processes.filter(process => process.pid !== optimisticProcess.pid);
        this.errorMessage = this.apiErrorMessage('Could not add the process', error);
      }
    });
  }

  load() {
    this.http.get<ProcessItem[]>(this.API + "/processes")
      .pipe(timeout(this.requestTimeout))
      .subscribe({
        next: data => {
          this.processes = data;
          this.isSaving = false;
        },
        error: error => {
          this.isSaving = false;
          this.errorMessage = this.apiErrorMessage('Could not load processes', error);
        }
      });
  }

  runFCFS() {
    if (this.processes.length === 0) {
      this.errorMessage = 'Add at least one process before running FCFS.';
      return;
    }

    this.errorMessage = '';
    this.resetSimulation();
    this.schedule = this.buildScheduleFromQueue();
    this.startSimulation();
  }

  clearAll() {
    this.isSaving = true;
    this.errorMessage = '';
    this.resetSimulation();

    this.http.delete(this.API + "/clear")
      .pipe(timeout(this.requestTimeout))
      .subscribe({
        next: () => {
          this.schedule = null;
          this.load();
        },
        error: error => {
          this.isSaving = false;
          this.errorMessage = this.apiErrorMessage('Could not clear processes', error);
        }
      });
  }

  isValidProcess() {
    return this.bt !== null && this.bt > 0 && this.at !== null && this.at >= 0;
  }

  formatNumber(value: number) {
    return Number.isInteger(value) ? value.toString() : value.toFixed(2);
  }

  segmentWidth(segment: TimelineSegment) {
    const totalTime = this.schedule?.summary.totalTime || 1;
    return `${Math.max((segment.duration / totalTime) * 100, 7)}%`;
  }

  processAccent(pid: number) {
    return `accent-${((pid - 1) % 6) + 1}`;
  }

  private nextProcessId() {
    return this.processes.length ? Math.max(...this.processes.map(process => process.pid)) + 1 : 1;
  }

  private apiErrorMessage(action: string, error: { status?: number; message?: string; error?: unknown }) {
    if (error.status === 0) {
      return `${action}. Java backend is not reachable. Start the Spring Boot app on port 8080 first.`;
    }

    const details = typeof error.error === 'string' ? error.error : error.message;
    return details ? `${action}. ${details}` : `${action}. Please check the Java backend.`;
  }

  isBusy() {
    return this.isSaving;
  }

  currentCpuLabel() {
    const activeSegment = this.schedule?.timeline.find(segment => this.segmentState(segment) === 'active');
    return activeSegment?.label || (this.schedule && !this.isSimulating ? 'Complete' : 'Idle');
  }

  readyQueue() {
    if (!this.schedule) {
      return this.processes.map(process => `P${process.pid}`).join(', ') || 'Empty';
    }

    const readyProcesses = this.schedule.processes
      .filter(process => this.simulatedTime >= process.arrivalTime && this.simulatedTime < process.startTime)
      .map(process => `P${process.pid}`);

    return readyProcesses.length ? readyProcesses.join(', ') : 'Empty';
  }

  displayState(process: ProcessItem) {
    if (!this.schedule) {
      return process.state;
    }

    const result = this.schedule.processes.find(item => item.pid === process.pid);

    if (!result) {
      return process.state;
    }

    if (this.simulatedTime >= result.completionTime) {
      return 'TERMINATED';
    }

    if (this.simulatedTime >= result.startTime) {
      return 'RUNNING';
    }

    if (this.simulatedTime >= result.arrivalTime) {
      return 'READY';
    }

    return 'NEW';
  }

  segmentState(segment: TimelineSegment) {
    if (this.simulatedTime >= segment.endTime) {
      return 'completed';
    }

    if (this.simulatedTime >= segment.startTime && this.simulatedTime < segment.endTime) {
      return 'active';
    }

    return 'pending';
  }

  segmentProgressWidth(segment: TimelineSegment) {
    if (this.simulatedTime >= segment.endTime) {
      return '100%';
    }

    if (this.simulatedTime <= segment.startTime) {
      return '0%';
    }

    const progress = ((this.simulatedTime - segment.startTime) / segment.duration) * 100;
    return `${Math.min(Math.max(progress, 0), 100)}%`;
  }

  scheduleProgressPercent() {
    const totalTime = this.schedule?.summary.totalTime || 1;
    return `${Math.min((this.simulatedTime / totalTime) * 100, 100)}%`;
  }

  private startSimulation() {
    if (!this.schedule || this.schedule.summary.totalTime === 0) {
      return;
    }

    this.simulatedTime = 0;
    this.isSimulating = true;
    this.cdr.detectChanges();

    this.simulationTimer = window.setInterval(() => {
      if (!this.schedule) {
        this.resetSimulation();
        return;
      }

      this.simulatedTime += 1;

      if (this.simulatedTime >= this.schedule.summary.totalTime) {
        this.simulatedTime = this.schedule.summary.totalTime;
        this.stopSimulation();
        this.clearCompletedQueue();
      }

      this.cdr.detectChanges();
    }, this.tickDuration);
  }

  private resetSimulation() {
    this.stopSimulation();
    this.simulatedTime = 0;
    this.cdr.detectChanges();
  }

  private stopSimulation() {
    if (this.simulationTimer !== null) {
      window.clearInterval(this.simulationTimer);
      this.simulationTimer = null;
    }

    this.isSimulating = false;
    this.cdr.detectChanges();
  }

  private clearCompletedQueue() {
    this.http.delete(this.API + "/clear")
      .pipe(timeout(this.requestTimeout))
      .subscribe({
        next: () => {
          this.processes = [];
          this.cdr.detectChanges();
        },
        error: error => {
          this.errorMessage = this.apiErrorMessage('Could not clear completed queue', error);
          this.cdr.detectChanges();
        }
      });
  }

  private buildScheduleFromQueue(): ScheduleResult {
    const sortedProcesses = [...this.processes].sort((a, b) => {
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime;
      }

      return a.pid - b.pid;
    });

    const timeline: TimelineSegment[] = [];
    const results: ScheduleProcessResult[] = [];
    let currentTime = 0;
    let totalWaitingTime = 0;
    let totalTurnaroundTime = 0;

    for (const process of sortedProcesses) {
      if (currentTime < process.arrivalTime) {
        timeline.push({
          label: 'Idle',
          pid: 0,
          startTime: currentTime,
          endTime: process.arrivalTime,
          duration: process.arrivalTime - currentTime,
          idle: true
        });
        currentTime = process.arrivalTime;
      }

      const startTime = currentTime;
      const completionTime = startTime + process.burstTime;
      const waitingTime = startTime - process.arrivalTime;
      const turnaroundTime = completionTime - process.arrivalTime;

      timeline.push({
        label: `P${process.pid}`,
        pid: process.pid,
        startTime,
        endTime: completionTime,
        duration: process.burstTime,
        idle: false
      });

      results.push({
        pid: process.pid,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        startTime,
        completionTime,
        waitingTime,
        turnaroundTime
      });

      totalWaitingTime += waitingTime;
      totalTurnaroundTime += turnaroundTime;
      currentTime = completionTime;
    }

    const processCount = results.length;

    return {
      processes: results,
      timeline,
      summary: {
        processCount,
        totalTime: currentTime,
        averageWaitingTime: processCount ? totalWaitingTime / processCount : 0,
        averageTurnaroundTime: processCount ? totalTurnaroundTime / processCount : 0
      }
    };
  }

  ngOnInit() {
    this.load();
  }

  ngOnDestroy() {
    this.stopSimulation();
  }
}
