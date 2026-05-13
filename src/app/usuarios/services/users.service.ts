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

  list(): Observable<UserPageResponse> {

    return this.api.get<UserPageResponse>(this.usersEp.list);
  }
}
