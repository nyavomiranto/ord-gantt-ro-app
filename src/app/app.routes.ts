import { Routes } from '@angular/router';
import { Layout } from './shared/layout/layout';
import { TaskContainer } from './features/task-container/task-container';

export const routes: Routes = [
    {
        path: '',
        component: Layout,
        children: [
            {
                path: '', 
                component: TaskContainer
            },
        ]
    }
];
