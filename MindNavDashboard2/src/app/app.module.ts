// app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';      // ✅ correct one
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatDialogModule } from '@angular/material/dialog';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// ⬇️ your declarations (no standalone components here)
import { BlogsPageComponent } from './pages/blogs-page/blogs-page.component';
import { JobApplicationsPageComponent } from './pages/job-applications/job-applications-page.component';
import { ApplicationsTableComponent } from './pages/job-applications/components/applications-table/applications-table.component';
import { ApplicationsFiltersComponent } from './pages/job-applications/components/applications-filters/applications-filters.component';
import { ApplicationsStatsComponent } from './pages/job-applications/components/applications-stats/applications-stats.component';
import { BlankLayoutComponent } from './layouts/blank-layout/blank-layout.component';
import { SidebarComponent } from './layouts/blank-layout/components/sidebar/sidebar.component';
import { TopBarComponent } from './layouts/blank-layout/components/top-bar/top-bar.component';
import { EditContainerComponent } from './pages/blogs-page/components/edit-container/edit-container.component';
import { CreateBlogComponent } from './pages/blogs-page/components/create-blog/create-blog.component';
import { BlogListComponent } from './pages/blogs-page/components/blog-list/blog-list.component';
import { BlogDeleteModalComponent } from './pages/blogs-page/components/blog-delete-modal/blog-delete-modal.component';
import { SearchPipe } from './shared/pipes/search.pipe';
import { SortByPipe } from './shared/pipes/sort-by.pipe';

import { QuillModule } from 'ngx-quill';

@NgModule({
  declarations: [
    AppComponent,
    BlogsPageComponent,
    JobApplicationsPageComponent,
    ApplicationsTableComponent,
    ApplicationsFiltersComponent,
    ApplicationsStatsComponent,
    BlankLayoutComponent,
    SidebarComponent,
    TopBarComponent,
    EditContainerComponent,
    CreateBlogComponent,
    BlogListComponent,
    BlogDeleteModalComponent,
    SearchPipe,
    SortByPipe,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    BrowserAnimationsModule,
    MatDialogModule,
    FontAwesomeModule,
    AppRoutingModule,   // brings your routes
    RouterModule,       // brings router directives/services into scope
    
    // ✅ quill editor
    QuillModule.forRoot(),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
