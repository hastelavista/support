const app = angular.module("app", ["ngRoute", 'ja.qr', 'dx']);
app.config(function ($routeProvider) {

    $routeProvider.when(rootPath, { templateUrl: rootPath + 'app/views/dashboard.html', controller: 'dashboardController' });

    $routeProvider.when(rootPath + "setup/users", { templateUrl: rootPath + 'app/views/setup/common-list.html', controller: 'userController' });
    $routeProvider.when(rootPath + "user/passwordchange", { templateUrl: rootPath + 'app/views/setup/passwordchange.html', controller: 'passwordChangeController' });
    $routeProvider.when(rootPath + "setup/softwarelist", { templateUrl: rootPath + 'app/views/setup/common-list.html', controller: 'softwareController' });
    $routeProvider.when(rootPath + "setup/fiscalyear", { templateUrl: rootPath + 'app/views/setup/common-list.html', controller: 'fiscalYearController' })


    $routeProvider.when(rootPath + "softwareUser", { templateUrl: rootPath + 'app/views/softwareUser/common-list.html', controller: 'softwareUser1Controller' });
    $routeProvider.when(rootPath + "softwareUser/softwareUserDetails/:id", { templateUrl: rootPath + 'app/views/softwareUser/common-list.html', controller: 'softwareUserDetailsController' });

    $routeProvider.when(rootPath + "updates", { templateUrl: rootPath + 'app/views/updates/common-list.html', controller: 'updateSoftwareUserController' });
    $routeProvider.when(rootPath + "updates/updatePerSoftwareUser/:id", { templateUrl: rootPath + 'app/views/updates/common-list.html', controller: 'UpdatePerSoftwareUserController' });
    $routeProvider.when(rootPath + "updates/allUpdateTasks/", { templateUrl: rootPath + 'app/views/updates/updateTaskList.html', controller: 'UpdateTasksListController' });

    $routeProvider.when(rootPath + "reports", { templateUrl: rootPath + 'app/views/reports/userReport.html', controller: 'userReportController' });


}); 
