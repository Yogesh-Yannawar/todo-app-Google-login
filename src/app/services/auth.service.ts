import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, from, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  User as FirebaseUser
} from '@angular/fire/auth';
import { User, AuthState } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);

  private authStateSubject = new BehaviorSubject<AuthState>({
    user: null,
    loading: true,
    error: null
  });

  authState$ = this.authStateSubject.asObservable();
  currentUser$ = this.authState$.pipe(map(state => state.user));
  isLoggedIn$ = this.currentUser$.pipe(map(user => !!user));

  constructor() {
    onAuthStateChanged(this.auth, (firebaseUser) => {
      if (firebaseUser) {
        const user = this.mapFirebaseUser(firebaseUser);
        this.authStateSubject.next({ user, loading: false, error: null });
      } else {
        this.authStateSubject.next({ user: null, loading: false, error: null });
      }
    });
  }

  private mapFirebaseUser(firebaseUser: FirebaseUser): User {
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL
    };
  }

  signUp(email: string, password: string, displayName: string): Observable<User> {
    this.authStateSubject.next({ ...this.authStateSubject.value, loading: true, error: null });
    return from(createUserWithEmailAndPassword(this.auth, email, password)).pipe(
      tap(async (cred) => {
        await updateProfile(cred.user, { displayName });
      }),
      map(cred => this.mapFirebaseUser(cred.user)),
      catchError(err => {
        this.authStateSubject.next({ ...this.authStateSubject.value, loading: false, error: err.message });
        return throwError(() => err);
      })
    );
  }

  signIn(email: string, password: string): Observable<User> {
    this.authStateSubject.next({ ...this.authStateSubject.value, loading: true, error: null });
    return from(signInWithEmailAndPassword(this.auth, email, password)).pipe(
      map(cred => this.mapFirebaseUser(cred.user)),
      catchError(err => {
        this.authStateSubject.next({ ...this.authStateSubject.value, loading: false, error: err.message });
        return throwError(() => err);
      })
    );
  }

  signInWithGoogle(): Observable<User> {
    const provider = new GoogleAuthProvider();
    return from(signInWithPopup(this.auth, provider)).pipe(
      map(cred => this.mapFirebaseUser(cred.user)),
      catchError(err => throwError(() => err))
    );
  }

  signOut(): Observable<void> {
    return from(signOut(this.auth));
  }

  getCurrentUser(): User | null {
    return this.authStateSubject.value.user;
  }
}
