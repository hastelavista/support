app.controller("passwordChangeController", function ($scope, $routeParams, $window) {
    helper.setTitle("Password Change");

    var changePassword = {};

    var form = $("#form").dxForm({
        formData: changePassword,
        items: [
            {
                dataField: "currentPassword",
                label: { text: "Current Password" },
                validationRules: [{
                    type: "required",
                    message: "Current Password is required"
                }]
            }, {
                dataField: "password",
                label: { text: "New Password" },
                validationRules: [{
                    type: "required",
                    message: "Password is required"
                }]
            }, {
                dataField: "confirmPassword",
                label: { text: "Confirm Password" },
                validationRules: [{
                    type: 'compare',
                    comparisonTarget() {
                        const password = form.getEditor('password');
                        if (password) {
                            return password.option('value');
                        }
                        return null;
                    },
                    message: "'Password' and 'Confirm Password' do not match.",
                },
                {
                    type: "required",
                    message: "Confirm Password is required"
                }]
            },
            {
                itemType: "group",
                colCount: 2,
                items: [
                    {
                        itemType: "button",
                        horizontalAlignment: "right",
                        buttonOptions: {
                            text: "Change Password",
                            type: "success",
                            useSubmitBehavior: true
                        }
                    },
                ]
            }]
    }).dxForm("instance");

    $('#form').on('submit', function (e) {
        e.preventDefault();

        var submitBtn = $('input[type="submit"]');
        submitBtn.attr('disabled', 'disabled');

        helper.ajax({
            url: rootPath + 'user/changepassword/',
            method: 'POST',
            data: changePassword,
            callback: res => {
                if (res.hasError) {
                    helper.showErrorMessage(res.message);
                }
                else {
                    helper.showMessage("Record Saved Successfully.");
                }
            },
            complete: function () {
                submitBtn.removeAttr('disabled');
            }
        });
    });
});