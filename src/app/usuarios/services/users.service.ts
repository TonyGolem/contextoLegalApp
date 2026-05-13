import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';
import {
  RegisterUserPayload,
  RegisterResponse,
  UserPageResponse,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UsersService {

  private readonly authEp  = environment.endpoints.auth;
  private readonly usersEp = environment.endpoints.users;

  constructor(private api: ApiService) {}

  register(payload: RegisterUserPayload): Observable<RegisterResponse> {
    return this.api.post<RegisterResponse>(this.authEp.register, payload);
  }

  list(pageNumber = 1, pageSize = 100, search?: string): Observable<UserPageResponse> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize',   pageSize);
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.api.get<UserPageResponse>(this.usersEp.list, params);
  }
}
