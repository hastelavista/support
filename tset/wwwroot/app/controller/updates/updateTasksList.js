app.controller("UpdateTasksListController", function ($scope, $http, $routeParams) {
    helper.setTitle("अद्यावधिक कार्यहरूको सूची");

    const taskStatus = context.getCachedData(context.cacheConfig.taskstatus);
    const lookupuser = helper.createStore({key: 'id', loadUrl: rootPath + 'api/setup/users'});

    $scope.formData = {

        mitiFrom: context.getCachedData(context.cacheConfig.fiscalyear)?.currentMiti || '',
        mitiTo: context.getCachedData(context.cacheConfig.fiscalyear)?.currentMiti || '',
       
        softwareUserId: null, statusId: null
    };

    init();
    getSoftwareUsers();


    function  getSoftwareUsers() {
        helper.ajax({
            url: rootPath + 'api/software/softwareuserlists',
            method: 'GET',
            callback: function (res) {
                if (!res.some(user => user.id === 0)) {
                    res.unshift({ id: null, softwareUserName: "-- सबै --" });
                }
                $scope.softwareUsers = res;

                buildForm();
                $scope.$apply();      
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
                    colCount: 5,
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
                        {
                            dataField: "softwareUserId",
                            label: { text: "प्रयोगकर्ता" },
                            editorType: "dxSelectBox",
                            editorOptions: {
                                dataSource: $scope.softwareUsers,
                                valueExpr: "id", displayExpr: "softwareUserName", placeholder: "-- सबै --",
                            }
                        },
                        {
                            dataField: "statusId",
                            label: { text: "स्थिति" },
                            editorType: "dxSelectBox",
                            editorOptions: {
                                dataSource: (() => {
                                    return [{ id: null, status: "-- सबै --" }, ...context.getCachedData(context.cacheConfig.taskstatus)];
                                })(),
                                valueExpr: "id", displayExpr: "status", placeholder: "-- सबै --",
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

        console.log("Before sending request:");
        console.log("mitiFrom (raw):", $scope.formData.mitiFrom);
        console.log("mitiTo (raw):", $scope.formData.mitiTo);

            const params = $.param($scope.formData);
            helper.ajax({
                url: rootPath + 'api/updates/filteredUpdateTasklists?' + params,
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
            onRowUpdating: function (e) {
                const editedData = { ...e.oldData, ...e.newData };
                console.log("editedData", editedData);
                
                return new Promise(function (resolve, reject) {
                    helper.ajax({
                        //key: 'id',
                        url: rootPath + 'api/updates/saveUpdateTasklist',
                        method: 'POST',
                        data: editedData,
                        callback: function (resp) {
                            helper.showMessage("Saved successfully");
                            $("#addPopup").dxPopup("instance").hide();
                            $("#list").dxDataGrid("instance").refresh();
                            resolve(); 
                        },
                        error: function () {
                            helper.showErrorMessage("Update failed");
                            reject();
                        }
                    });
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
                { dataField: "miti", caption: "मिति", width: 100, allowEditing: false },
                { dataField: "softwareUserName", caption: "उपयोगकर्ता", width: 180, allowEditing: false },
                { dataField: "softwareNameNp", caption: "सफ्टवेयर", width: 180, allowEditing: false },
                { dataField: "task", caption: "कार्यहरू", allowEditing: false },
                //{ dataField: "supportReqBy", caption: "सम्पर्क गर्ने व्यक्ति", width: 150 },
                {
                    dataField: "createdBy", caption: "कार्य गर्ने व्यक्ति", width: 120,
                    lookup: { dataSource: lookupuser, valueExpr: "id", displayExpr: "name" },
                },
                {
                    dataField: "taskStatus", caption: "स्थिति", width: 90,
                    lookup: { dataSource: taskStatus, valueExpr: "id", displayExpr: "status" }
                }

            ],
            editing: {
                mode: "popup",
                allowEditing: true,
                allowUpdating: true,
                useIcons: true,
                popup: {
                    title: "कार्य विधि",
                    showTitle: true,
                    width: 500,
                    height: "auto",
                    position: { my: "center", at: "center", of: window },
                },
                form: {
                    colCount: 1,
                    items: [
                        //{ dataField: "miti", label: { text: "मिति" } },
                        //{ dataField: "softwareUserName", caption: "उपयोगकर्ता" },
                        //{ dataField: "softwareNameNp", caption: "सफ्टवेयर" },
                        //{ dataField: "task", caption: "कार्यहरू" },
                        {
                            dataField: "taskStatus", label: { text: "स्थिति" },
                            editorType: "dxSelectBox",
                            editorOptions: {
                                dataSource: taskStatus,
                                valueExpr: "id", displayExpr: "status", placeholder: "स्थिति छान्नुहोस्"
                            },
                            validationRules: [{ type: "required", message: "स्थिति छान्नुहोस्" }]
                        },
                        //{
                        //    dataField: "task", label: { text: "कार्यहरू" }, editorType: "dxTextArea",
                        //    editorOptions: {
                        //        minHeight: 100, maxHeight: 250, autoResizeEnabled: true
                        //    }
                        //}
                    ]
                }
            },
            headerFilter: { visible: true },
            height: "auto",
            scrolling: {
                mode: "standard",
                useNative: true,
                showScrollbar: "always"
            },
            paging: {
                enabled: true, mpageSize: 25
            },
            pager: {
                visible: true,
                showPageSizeSelector: true,
                allowedPageSizes: [25, 50, 75, 100],
            },
            filterRow: { visible: true },
            searchPanel: { visible: true },
            groupPanel: { visible: true },
            allowColumnReordering: true,
            allowColumnResizing: true,
            showBorders: true,
            wordWrapEnabled: true,
            columnAutoWidth: false,
         
        };
    }


});
