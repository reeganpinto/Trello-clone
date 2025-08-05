import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

let totalRequests = 0;

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);

  // Increment total requests
  totalRequests++;
  loadingService.setLoading(true);

  return next(req).pipe(
    finalize(() => {
      // Decrement total requests
      totalRequests--;
      
      // If no more requests, stop loading
      if (totalRequests === 0) {
        loadingService.setLoading(false);
      }
    })
  );
};