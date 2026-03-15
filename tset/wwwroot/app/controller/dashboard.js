app.controller("dashboardController", function ($scope, $window) {
    helper.setTitle('ड्यासबोर्ड');

    $scope.todaydate = context.getCachedData(context.cacheConfig.fiscalyear)?.currentMiti

    $scope.currentUser = context.getCachedData(context.cacheConfig.currentUser);
    const currentUser = $scope.currentUser;
    console.log(currentUser);
    const isAdmin = $scope.currentUser.isAdmin;

    $('#todayDate').text($scope.todaydate);
    $('#welcomeMessage').text(currentUser.name ? 'स्वागत छ, ' + currentUser.name + '!' : 'स्वागत छ');
   
    $('#barchart').dxChart({
        dataSource: helper.createStore({
            key: "id",
            loadUrl: rootPath + 'api/report/barchart?userId=' + currentUser.id,
        }),

        commonSeriesSettings: {
            argumentField: 'name',
            type: 'bar'
        },
        series: [
            { valueField: 'entryCountofTippani', name: 'टिप्पणी', color: '#ffaa66' },
            { valueField: 'entryCountofUpdates', name: 'अद्यावधिक', color: '#66aaff' }
        ],

        title: {
            text: isAdmin
                ? 'कार्यहरु, कर्मचारी अनुसार'
                : currentUser.name + ' को , कार्य विवरण',

            font: { size: 22, family: 'inherit' },
            alignment: 'center',
            margin: { bottom: 20 }
        },

        tooltip: { enabled: true },

        legend: {
            visible: true, verticalAlignment: 'bottom', horizontalAlignment: 'center'
        },
        export: { enabled: false }
    });





    $('#todayupdatetaskgridTitle').text(currentUser.name + ' द्वारा आज थपिएको अद्यावधिक');
    $("#todayupdatetaskgrid").dxDataGrid({

        dataSource: helper.createStore({
            key: 'id',
            loadUrl: rootPath + 'api/report/todayupdatetasks?userId=' + currentUser.id,
        }),

        title: currentUser.name + 'द्वारा आज थपिएको अद्यावधिक',

        columns: [
            {
                caption: "SN",
                width: 50,
                allowEditing: false,
                showEditorAlways: false,
                visibleInEditing: false,
                cellTemplate: function (container, options) {
                    const grid = $("#todayupdatetaskgrid").dxDataGrid("instance");
                    const rowIndex = grid.pageIndex() * grid.pageSize() + options.rowIndex + 1;
                    container.text(rowIndex);
                },
            },
            { dataField: "miti", caption: "मिति" },
            { dataField: "softwareUserName", caption: "प्रयोगकर्ता" },
            { dataField: "softwareName", caption: "सफ्टवेयर" },
            { dataField: "task", caption: "कार्यहरू" },
            { dataField: "status", caption: "स्थिति" },
        ],
        //filterRow: { visible: true },
        //searchPanel: { visible: true },
        //groupPanel: { visible: true },
        allowColumnReordering: true,
        allowColumnResizing: true,
        columnAutoWidth: true,
        showBorders: true
    });

});



