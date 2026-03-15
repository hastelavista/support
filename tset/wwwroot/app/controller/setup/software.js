app.controller("softwareController", function ($scope, $window) {
    helper.setTitle("Software Lists");

    //helper.ajax({
    //    url: rootPath + 'api/setup/softwarelist',
    //    method: 'GET',
    //    callback: function (resp) {
    //        dataGridInstance.option("dataSource", resp);
    //    }
    //});

    var dataSource = helper.createStore({
        key: 'id',
        loadUrl: rootPath + 'api/setup/softwarelist',
        saveUrl: rootPath + 'api/setup/savesoftware',
        deleteUrl: rootPath + 'api/setup/deletesoftware'

    });

    var dataGridInstance = $("#list").dxDataGrid({
        dataSource: dataSource,
        keyExpr: 'id',

        columns: [
            {
                caption: "SN",
                width: 50,
                allowEditing: false,
                showEditorAlways: false,
                visibleInEditing: false,
                cellTemplate: function (container, options) {
                    const grid = $("#list").dxDataGrid("instance");
                    const rowIndex = grid.pageIndex() * grid.pageSize() + options.rowIndex + 1;
                    container.text(rowIndex);
                },
            },
            {
                dataField: "softwareName", allowGrouping: false,
                validationRules: [{ type: "required", message: "Required" }]
            },
            {
                dataField: "softwareNameNp", caption: "सफ्टवेयरको नाम", allowGrouping: false,
                validationRules: [{ type: "required", message: "सफ्टवेयरको नाम थप्नुहोस" }]
            },
            //{ dataField: "displayOrder" },
            {
                type: "buttons",
                buttons: ["edit", "delete"]
            }
        ],
        editing: {
            mode: "popup",
            allowUpdating: true,
            allowDeleting: true,
            allowAdding: true,
            useIcons: true,
            form: {
                colCount: 1,
                items: [
                    { dataField: "softwareName" },
                    { dataField: "softwareNameNp", caption: "सफ्टवेयरको नाम" },
                    //{ dataField: "displayOrder" }
                    
                ]
            },
            popup: {
                title: "Software Info",
                showTitle: true,
                width: 400,     
                height: "auto", 
                maxHeight: 400,
                position: {
                    my: "center",
                    at: "center",
                    of: window
                }
            }
        },
        filterRow: { visible: true },
        searchPanel: { visible: true },
        groupPanel: { visible: true },
        allowColumnReordering: true,
        allowColumnResizing: true,
        columnAutoWidth: true,
        showBorders: true
    }).dxDataGrid("instance");

});
