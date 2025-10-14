import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OpenWebsiteComponent } from './pages/open-website/open-website.component';


const routes: Routes = [
  { path: '', redirectTo: '/create-website', pathMatch: 'full' },
  { path: 'create-website', component: OpenWebsiteComponent}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
