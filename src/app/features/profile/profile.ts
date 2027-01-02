import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Header } from '../../shared/components/organisms/header/header';
import { ProfileDeleteCard } from './components/profile-delete-card/profile-delete-card';
import { ProfilePersonalCard } from './components/profile-personal-card/profile-personal-card';
import { ProfileRegistrationCard } from './components/profile-registration-card/profile-registration-card';
import { PROFILE_MOCK } from './profile.mock';

/** Página "Meu perfil". O padding vem do main-layout; a rota é adicionada em outro PR. */
@Component({
  selector: 'app-profile',
  imports: [Header, ProfileDeleteCard, ProfilePersonalCard, ProfileRegistrationCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  host: { class: 'block min-w-0' },
})
export class Profile {
  // TODO(api): substituir pelo perfil vindo da API.
  protected readonly profile = PROFILE_MOCK;
}
