import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideEllipsis, lucideTrash2 } from '@ng-icons/lucide';
import { HlmAlertImports } from '@luma/alert';
import { HlmBadgeImports } from '@luma/badge';
import { HlmButtonImports } from '@luma/button';
import { HlmCardImports } from '@luma/card';
import { HlmCheckboxImports } from '@luma/checkbox';
import { HlmDropdownMenuImports } from '@luma/dropdown-menu';
import { HlmFieldImports } from '@luma/field';
import { HlmInputImports } from '@luma/input';
import { HlmNativeSelectImports } from '@luma/native-select';
import { HlmProgressImports } from '@luma/progress';
import { HlmRadioGroupImports } from '@luma/radio-group';
import { HlmSliderImports } from '@luma/slider';
import { HlmSwitchImports } from '@luma/switch';
import { HlmTableImports } from '@luma/table';
import { HlmTabsImports } from '@luma/tabs';
import { MEMBERS } from './members';

@Component({
  selector: 'app-luma-screens',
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
export class LumaScreens {
  protected readonly members = MEMBERS;

  protected readonly bars = [60, 85, 45, 95, 70];
}
