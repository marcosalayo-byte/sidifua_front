import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";
import { distinctUntilChanged, map } from "rxjs/operators";

export interface BaseFilters {
  page?: number;
  pageSize?: number;
  [key: string]: any;
}

@Injectable({
  providedIn: "root",
})
export class FilterStateService {
  private filterStates = new Map<string, BehaviorSubject<BaseFilters>>();
  private defaultPageSize = 10;

  constructor() {}

  private getOrCreateFilterSubject(
    key: string,
    defaultFilters: BaseFilters = {}
  ): BehaviorSubject<BaseFilters> {
    if (!this.filterStates.has(key)) {
      const initialFilters = {
        page: 1,
        pageSize: this.defaultPageSize,
        ...defaultFilters,
      };
      this.filterStates.set(
        key,
        new BehaviorSubject<BaseFilters>(initialFilters)
      );
    }
    return this.filterStates.get(key)!;
  }

  setFilters(key: string, filters: Partial<BaseFilters>): void {
    const subject = this.getOrCreateFilterSubject(key, {});
    const currentFilters = subject.getValue();
    const updatedFilters = { ...currentFilters, ...filters };
    subject.next(updatedFilters);
  }

  getFilters(key: string, defaultFilters: BaseFilters = {}): BaseFilters {
    return this.getOrCreateFilterSubject(key, defaultFilters).getValue();
  }

  getFilters$(
    key: string,
    defaultFilters: BaseFilters = {}
  ): Observable<BaseFilters> {
    return this.getOrCreateFilterSubject(key, defaultFilters)
      .asObservable()
      .pipe(
        distinctUntilChanged(
          (prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)
        )
      );
  }
  resetFilter(key: string, defaultFilters: BaseFilters = {}): void {
    const initialFilters = {
      page: 1,
      pageSize: this.defaultPageSize,
      ...defaultFilters,
    };
    this.getOrCreateFilterSubject(key, defaultFilters).next(initialFilters);
  }

  resetAllFilters(): void {
    console.log("Reseteando todos los filtros...");
    this.filterStates.clear();
  }
}
