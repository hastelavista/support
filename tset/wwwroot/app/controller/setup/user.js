
app.controller("userController", function ($scope, $window) {
    helper.setTitle("प्रयोगकर्ता");

    const permission = [{ id: 1, name: 'Administrator' }, { id: 2, name: 'User' }];
    var currentEmployee = {};
    var currentEmployeeId = 0;

   
    onEditingStart = (e) => {
        e.component.columnOption("password", "formItem.visible", false);

    }
    onInitNewRow = (e) => {
        e.component.columnOption("password", "formItem.visible", true);

    }
 

    var selectedRowData = {};

    var dataGrid = $("#list").dxDataGrid({
        dataSource: helper.createStore({
            key: 'id',
            loadUrl: rootPath + 'user/users',
            saveUrl: rootPath + 'user/saveuser',
            deleteUrl: rootPath + 'user/deleteuser'
        }),
        editing: {
            mode: "popup",
            allowUpdating: true,
            allowAdding: true,
            allowDeleting: true,
            popup: {
                title: "प्रयोगकर्ता",
                showTitle: true,
                width: 600,
                height: 450
            },
            form: {
                items: [
                    { dataField: "name", colSpan: 2 },
                    { dataField: "permissionId", colSpan: 2 },
                    { dataField: "email", colSpan: 2 },
                    { dataField: "mobileNumber", colSpan: 2 },
                    { dataField: "username", colSpan: 2 },
                    { dataField: "password", colSpan: 2 }
                ]
            }
        },
        paging: {
            pageSize: 10
        },
        pager: {
            showPageSizeSelector: true,
            allowedPageSizes: [10, 25, 50, 100]
        },
        remoteOperations: false,
        searchPanel: {
            visible: true,
            highlightCaseSensitive: true
        },
        allowColumnReordering: true,
        rowAlternationEnabled: true,
        showBorders: true,
        showRowLines: true,
        onEditorPreparing: function (e) {
          
            if (e.parentType === "dataRow" && e.dataField === "password") {
                    if (e.row.data.id > 0) {
                        e.editorOptions.disabled = true;
                    }
                    e.editorOptions.mode = 'password';
                
            }
        },
        columns: [
            {
                dataField: "name",
                caption: "प्रयोगकर्ता नाम",
                validationRules: [{ type: "required", message: 'प्रयोगकर्ता नाम आवश्यक छ' }]
            },
            {
                dataField: "permissionId",
                caption: "परमिशन",
                lookup: {
                    dataSource: permission,
                    valueExpr: "id",
                    displayExpr: "name"
                },
                validationRules: [{ type: "required", message: 'परमिशन आवश्यक छ' }]
            },
            {
                dataField: "username",
                caption: "यूजरनेम",
                validationRules: [{ type: "required", message: 'पासवर्ड आवश्यक छ' }]
            },
            {
                dataField: "password",
                caption: "पासवर्ड",
                visible: false,
                validationRules: [{ type: "required", message: 'पासवर्ड आवश्यक छ' }]
            },
            {
                dataField: "email",
                caption: "ईमेल",
                validationRules: [{
                    type: "required",
                    message: "ईमेल आवश्यक छ"
                },
                {
                    type: "email",
                    message: "Email is invalid"
                }
                ]
            },
            {
                dataField: "mobileNumber",
                caption: "मोबाइल नम्बर",
                validationRules: [{ type: "required", message: 'कृपया मोबाइल नम्बर राख्नुहोला' }]
            },
            {
                type: 'buttons',
                buttons: ['edit', 'delete',
                    {
                        icon: "fas fa-key",
                        hint: "Password Reset",
                        onClick: function (e) {
                            selectedRowData = e.row.data;
                            passwordPopUp.option("title", "Change Password#" + e.row.data.name);
                            passwordPopUp.show();
                        }
                    }]
            }
        ]
    }).dxDataGrid('instance');

    function stateCellTemplate(cellData) {
        if (cellData.data.reconciliationCenterId === null) {
            return "True";
        } else {
            return "False";
        }
    }

    var passwordPopUp = $("#popUp").dxPopup({
        showTitle: true,
        width: 500,
        height: 250,
        contentTemplate: function () {
            return passwordResetForm;
        }
    }).dxPopup("instance");

    var passwordResetForm = $("<div />").dxForm({
        items: [
            {
                dataField: "NewPassword",
                editorType: "dxTextBox",
                validationRules: [{
                    type: "required",
                    message: "Password is required"
                }]
            },
            {
                dataField: "ConfirmPassword",
                editorType: "dxTextBox",
                validationRules: [{
                    type: "required",
                    message: "Confirm Password is required"
                },
                {
                    type: "compare",
                    comparisonTarget: function () {
                        var password = $("#NewPassword").dxTextBox("instance");
                        if (password) {
                            return password.option("value");
                        }
                    },
                    message: "'Password' and 'Confirm Password' do not match."
                }]
            },
            {
                itemType: "group",
                colCount: 2,
                items: [
                    {
                        itemType: "button",
                        horizontalAlignment: "left",
                        buttonOptions: {
                            text: "Change",
                            type: "success",
                            useSubmitBehavior: true,
                            onClick: function (e) {
                                var formInstance = passwordResetForm.dxForm("instance");
                                var newPassword = formInstance.getEditor('NewPassword').option('value');
                                var confirmPassword = formInstance.getEditor('ConfirmPassword').option('value');
                                console.log(newPassword)
                                console.log(confirmPassword)
                                if (newPassword == '' || confirmPassword == '' || (newPassword !== confirmPassword))
                                    return false;
                                var rowId = selectedRowData.id;
                                console.log('submit');
                                helper.ajax({
                                    url: rootPath + 'user/userpasswordchange/',
                                    method: 'POST',
                                    data: { id: rowId, newPassword: newPassword },
                                    callback: () => {
                                        var formInstance = passwordResetForm.dxForm("instance");
                                        formInstance.getEditor('NewPassword').option('value', '')
                                        formInstance.getEditor('ConfirmPassword').option('value', '')
                                        passwordPopUp.hide();
                                    }
                                });
                            }
                        }
                    },
                    {
                        itemType: "button",
                        buttonOptions: {
                            text: "Close",
                            onClick: function () {
                                // Implement your logic here
                                var formInstance = passwordResetForm.dxForm("instance");
                                formInstance.getEditor('NewPassword').option('value', '')
                                formInstance.getEditor('ConfirmPassword').option('value', '')
                                passwordPopUp.hide();
                            }
                        }
                    }
                ]
            }
        ]
    });


})