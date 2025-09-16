import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { TransferStateService } from '@scullyio/ng-lib';

@Injectable({
  providedIn: 'root'
})
export class ApplicationformResolver implements Resolve<any> {
  constructor(
    private http: HttpClient,
    private transferStateService: TransferStateService
  ) {}

  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    const lang = route.paramMap.get('lang') || 'en';

    // ✅ Only load the applicationform JSON for the given lang
    const applicationFormUrl = `../../../assets/${environment.projectName}/content/${lang}/applicationform-page/applicationform.json`;

    return this.transferStateService.useScullyTransferState(
      `applicationForm-${lang}`,
      this.http.get<any>(applicationFormUrl).pipe(
        catchError((error) => {
          console.error('Error loading application form JSON:', error);
          return of(null);
        })
      )
    );
  }
}
