//app.controller("userReportController", function ($scope, $window) {
//    helper.setTitle("प्रतिवेदन");

//    $('#form').find(".miti").npdatepicker()
//    getUsers();
//    function getUsers() {
//        helper.ajax({
//            url: rootPath + 'api/common/users',
//            method: 'GET',
//            async: false,

//            callback: function (res) {
//                $scope.Users = res;
//            }
//        });
//    }

//    $("#form").on("submit", function (e) {
//        e.preventDefault();
//        getData();
//    });

//    getData();
//    function getData() {
//        var formData = $("#form").serialize();
//        helper.ajax({
//            url: rootPath + 'api/report/allreports?' + formData,
//            callback: function (resp) {
//                $scope.detail = resp;
//                $scope.$digest();

//            }
//        });
//    }
//});

app.controller("userReportController", function ($scope) {
    helper.setTitle("प्रतिवेदन");

    var currentUser = context.getCachedData(context.cacheConfig.currentUser);
    var isAdmin = currentUser.isAdmin === true;
    var currentEmployeeId = currentUser.id;

    $scope.formData = {
        mitiFrom: context.getCachedData(context.cacheConfig.fiscalyear)?.currentMiti || '',
        mitiTo: context.getCachedData(context.cacheConfig.fiscalyear)?.currentMiti || '',
        softwareUserId: 0,
        userId: isAdmin ? 0 : currentEmployeeId
    };

    $scope.detail = [];

    if (isAdmin) {
        getUsers();
    } else {
        $scope.Users = [{
            id: currentUser.id,
            name: currentUser.name
        }];
        buildForm();
        init();
        //getData();
    }

    function getUsers() {
        helper.ajax({
            url: rootPath + 'api/setup/users',
            method: 'GET',
            async: false,
            callback: function (res) {
                res.unshift({ id: 0, name: "-- सबै --" });
                $scope.Users = res;
                buildForm(); 
                init();
                getData();
            }
        });
    }

    function getSoftwareUsers() {
        helper.ajax({
            url: rootPath + 'api/software/softwareuserlists',
            method: 'GET',
            async: false,
            callback: function (res) {
                res.unshift({ id: 0, name: "-- सबै --" });
                $scope.Users = res;
                buildForm();
                init();
                getData();
            }
        });
    }




    function buildForm() {
        $scope.form = {
            formData: $scope.formData,
            labelLocation: "top",
            alignItemLabels: false,
            items: [
                {
                    itemType: "group",
                    colCount: 4,
                    items: [
                        {
                            dataField: "mitiFrom",
                            label: { text: "मिति देखि" },
                            template: utils.mitiFormTemplate

                        },
                        {
                            dataField: "mitiTo",
                            label: { text: "मिति सम्म" },
                            template: utils.mitiFormTemplate

                        },
                        //{
                        //    dataField: "softwareUserId",
                        //    label: { text: "उपयोगकर्ता" },
                        //    editorType: "dxSelectBox",
                        //    editorOptions: {
                        //        dataSource: $scope.SoftwareUsers,
                        //        valueExpr: "id",
                        //        displayExpr: "name",
                        //        placeholder: "-- सबै --"
                        //    }
                        //},
                        {
                            dataField: "userId",
                            label: { text: "कर्मचारी" },
                            editorType: "dxSelectBox",
                            editorOptions: {
                                dataSource: $scope.Users,
                                valueExpr: "id",
                                displayExpr: "name",
                                placeholder: "-- सबै --",
                                disabled: !isAdmin
                            }
                        },
                        {
                            itemType: "simple",
                            label: { text: "खोज्नुहोस" }, 
                            colSpan: 1,                
                            cssClass: "form-button-align", 
                            template: function (data, itemElement) {
                                $("<div>")
                                    .dxButton({
                                        icon: "search",
                                        hint: "Search",
                                        type: "default",
                                        stylingMode: "contained",
                                        width: "35%", 
                                        onClick: function () {
                                            getData();
                                        }
                                    })
                                    .appendTo(itemElement);
                            }
                        }
                    ]
                }
            ]
        };

        $scope.searchButtonOptions = {
            text: "Search",
            type: "default",
            onClick: function () {
                getData();
            }
        };
    }

    function getData() {
        const params = $.param($scope.formData);
        helper.ajax({
            url: rootPath + 'api/report/allreports?' + params,
            callback: function (resp) {
                $scope.detail = resp;
                $scope.gridInstance.option("dataSource", resp);
                $scope.$digest();
            }
        });
    }

    function init() {
        $scope.dataGridOptions = {
            dataSource: $scope.detail, 
            height: "100%",
            width: "100%",
            onInitialized: function (e) {
                $scope.gridInstance = e.component;
            },
            onToolbarPreparing: function (e) {
                e.toolbarOptions.items.push({
                    location: "after",
                    widget: "dxButton",
                  
                });
            },
            columns: [
                {
                    caption: "क्र.स",
                    cellTemplate: function (container, options) {
                        container.text(options.rowIndex + 1);
                    },
                    width: 50
                },
                { dataField: "miti", caption: "मिति", width: 100 },
                { dataField: "softwareUserName", caption: "उपयोगकर्ता", width: 180 },
                { dataField: "softwareNameNp", caption: "सफ्टवेयर", width: 180 },
                { dataField: "remarks", caption: "टिप्पणी",  },
                { dataField: "supportReqBy", caption: "सम्पर्क गर्ने व्यक्ति", width: 150 },
                { dataField: "createdByName", caption: "कार्य गर्ने व्यक्ति", width: 120 }
            ],
            showBorders: true,
            wordWrapEnabled: true,
            columnAutoWidth: false
        };
    }
   
});
