import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import CameraRegular from '@fos-icons/angular/regular/camera';
import CameraFilled from '@fos-icons/angular/filled/camera';
import CalendarAddRegular from '@fos-icons/angular/regular/calendar-add';
import SlashDividerRegular from '@fos-icons/angular/regular/slash-divider';

@Component({
  selector: 'icon-test',
  imports: [CameraRegular, CameraFilled, CalendarAddRegular, SlashDividerRegular],
  template: `
    <svg fos-camera-regular class="camera"></svg>
    <svg fos-camera-regular [size]="32" title="Camera &amp; lens" [strokeWidth]="2" color="red"></svg>
    <svg fos-camera-filled label="Record" [strokeWidth]="3"></svg>
    <svg fos-calendar-add-regular iconId="calendar" primaryColor="navy"></svg>
    <svg fos-calendar-add-regular></svg>
    <svg fos-calendar-add-regular></svg>
    <svg fos-camera-filled></svg>
    <svg fos-slash-regular></svg>
    <svg fos-slash-divider-regular></svg>
    <svg fos-camera-regular flip="horizontal" [rotate]="90"></svg>
  `,
})
class Consumer {}

export function render() {
  return renderApplication(
    (context) => bootstrapApplication(Consumer, {
      providers: [provideServerRendering(), provideZonelessChangeDetection()],
    }, context),
    { document: '<icon-test></icon-test>', url: 'http://localhost/', allowedHosts: ['localhost'] },
  );
}
