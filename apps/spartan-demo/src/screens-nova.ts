import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideEllipsis, lucideTrash2 } from '@ng-icons/lucide';
import { HlmAlertImports } from '@nova/alert';
import { HlmBadgeImports } from '@nova/badge';
import { HlmButtonImports } from '@nova/button';
import { HlmCardImports } from '@nova/card';
import { HlmCheckboxImports } from '@nova/checkbox';
import { HlmDropdownMenuImports } from '@nova/dropdown-menu';
import { HlmFieldImports } from '@nova/field';
import { HlmInputImports } from '@nova/input';
import { HlmNativeSelectImports } from '@nova/native-select';
import { HlmProgressImports } from '@nova/progress';
import { HlmRadioGroupImports } from '@nova/radio-group';
import { HlmSliderImports } from '@nova/slider';
import { HlmSwitchImports } from '@nova/switch';
import { HlmTableImports } from '@nova/table';
import { HlmTabsImports } from '@nova/tabs';
import { MEMBERS } from './members';

@Component({
  selector: 'app-nova-screens',
  imports: [
    NgIcon,
    HlmAlertImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmDropdownMenuImports,
    HlmFieldImports,
    HlmInputImports,
    HlmNativeSelectImports,
    HlmProgressImports,
    HlmRadioGroupImports,
    HlmSliderImports,
    HlmSwitchImports,
    HlmTableImports,
    HlmTabsImports,
  ],
  providers: [provideIcons({ lucideCircleAlert, lucideEllipsis, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './screens.html',
})
export class NovaScreens {
  protected readonly members = MEMBERS;

  protected readonly bars = [60, 85, 45, 95, 70];
}
