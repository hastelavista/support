app.controller("updateSoftwareUserController", function ($scope, $http, $routeParams) {
    helper.setTitle("प्रयोगकर्ताहरूको सूची" +" " + "(अद्यावधिक)");



    const nonEmptySoftwareFilter = [
        ["!", ["softwareId", "=", null]],
        "and",
        ["!", ["softwareId", "=", ""]],
        "and",
        ["!", ["softwareId", "=", "[]"]]
    ];

    $("#list").dxDataGrid({
        dataSource: helper.createStore({
            key: 'id',
            loadUrl: rootPath + 'api/software/softwareuserlists',

        }),

        onInitialized: function (e) {
            e.component.filter(nonEmptySoftwareFilter);
        },

        onToolbarPreparing(e) {
            e.toolbarOptions.items.unshift(

                {
                    location: "before",
                    widget: "dxCheckBox",
                    options: {
                        value: false,
                        text: "सबै प्रयोगकर्ताको सूची",
                        onValueChanged: function (args) {
                            const grid = $("#list").dxDataGrid("instance");

                            if (args.value) {
                                grid.clearFilter();
                            } else {
                                grid.filter(nonEmptySoftwareFilter);
                            }
                        }
                    }
                },
                {
                    location: "after",
                    widget: "dxButton",
                    options: {
                        icon: "refresh",
                        hint: "Refresh",
                        onClick: function () {
                            const grid = $("#list").dxDataGrid("instance");

                            grid.clearFilter();
                            grid.searchByText("");
                            grid.state(null);
                            grid.filter(nonEmptySoftwareFilter);
                            grid.refresh();

                            const toolbar = grid.element().find('.dx-toolbar');
                            const checkbox = toolbar.find('.dx-checkbox').dxCheckBox('instance');
                            if (checkbox) {
                                checkbox.option('value', false);
                            }
                        }
                    }
                }
            );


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
        columnAutoWidth: true,
        showBorders: true,

        columns: [
            {
                caption: "SN", width: 50,
                cellTemplate: function (container, options) {
                    const grid = $("#list").dxDataGrid("instance");
                    const rowIndex = grid.pageIndex() * grid.pageSize() + options.rowIndex + 1;
                    container.text(rowIndex);
                },
            },

            {
                dataField: "provinceId", caption: "प्रदेश", allowGrouping: true, allowEditing: false,
                lookup: { dataSource: context.getCachedData(context.cacheConfig.province), valueExpr: "id", displayExpr: "nameNp" },
            },


            {
                dataField: "districtId", caption: "जिल्ला", allowGrouping: true, allowEditing: false,
                headerFilter: {
                    allowSearch: true,
                    searchExpr: ['provinceId', 'districtId'],
                },
                lookup: {
                    dataSource: context.getCachedData(context.cacheConfig.district),
                    valueExpr: "id", displayExpr: "nameNp"
                },
            },

            {
                dataField: "localBodyId", caption: "उपयोगकर्ता", allowGrouping: true, allowEditing: false,
                lookup: {
                    dataSource: context.getCachedData(context.cacheConfig.localBody),
                    valueExpr: "id", displayExpr: "nameNp"
                },
                cellTemplate: function (container, options) {
                    const displayText = options.text || "-";
                    const softwareUserId = options.data.id;
                    const id = softwareUserId;
                    $("<a>")
                        .attr("href", "#!/updates/updatePerSoftwareUser/" + id)
                        .text(displayText)
                        .appendTo(container);

                }
            },
            {
                dataField: "softwareId", caption: "सफ्टवेयरको नाम", allowEditing: true,
            
                calculateDisplayValue: function (e) {
                    var softwareIds = [];
                    if (e.softwareId && !Array.isArray(e.softwareId)) {
                        try {
                            softwareIds = JSON.parse(e.softwareId);
                        } catch (err) {
                            softwareIds = [];
                        }
                    } else {
                        softwareIds = e.softwareId || [];
                    }

                    var softwareData = context.getCachedData(context.cacheConfig.softwareList);
                    var softwareNames = softwareIds.map(id => {
                        const item = softwareData.find(x => x.id == id);
                        return item?.softwareNameNp || "";
                    });

                    return softwareNames.join(', ');
                }
            },
       
        ]

    });

});