import React from "react";
import { Formik, Form, Field } from "formik";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { resetEmailLinkApi } from "../util/ApiUtil";

const ResetEmailLink = () => {
  const onFormSubmit = async (values, actions) => {
    const apiResponse = await resetEmailLinkApi(values.email);

    if (apiResponse.status === 1) {
      toast(
        "You will receive a password reset email, if user with that email exists",
      );
      actions.resetForm();
    } else {
      toast(apiResponse.payLoad);
    }
  };

  return (
    <Formik initialValues={{ email: "" }} onSubmit={onFormSubmit}>
      <div className="flex min-h-screen flex-col items-center px-4 pt-6 sm:justify-center sm:pt-0">
        <div className="flex flex-col items-center">
          <img
            alt=""
            className="h-12 w-12"
            src="https://cdn-icons-png.flaticon.com/512/4052/4052984.png"
          />
          <h1 className="text-center text-2xl font-bold text-purple-800">
            Forgot Password?
          </h1>
        </div>

        <div className="mt-4 w-full max-w-sm overflow-hidden rounded-lg bg-white px-4 py-4 shadow-md">
          <Form>
            <div className="mt-2">
              <label
                className="mb-2 block text-left text-sm text-purple-700"
                htmlFor="email"
              >
                Enter your email
              </label>
              <Field
                id="email"
                name="email"
                type="email"
                placeholder="Enter Email"
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
            </div>

            <div className="mt-3 flex items-center">
              <button
                type="submit"
                className="w-full rounded-md bg-purple-700 px-4 py-2 tracking-wide text-white transition-colors duration-200 hover:bg-purple-600 focus:bg-purple-600 focus:outline-none"
              >
                Send Password Reset Link
              </button>
            </div>
          </Form>

          <p className="mt-3 text-sm text-gray-800">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="text-purple-600 hover:underline">
              Sign up
            </Link>
          </p>
          <p className="mt-3 text-sm text-gray-800">
            Already have an account?{" "}
            <Link to="/login" className="text-purple-600 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </Formik>
  );
};

export default ResetEmailLink;
