import { useState } from "react";
import { useFormik } from "formik";
import "./Pages.css";
import "./ContactPage.css";

import french from "../texts/french.json";
import spanish from "../texts/spanish.json";
import english from "../texts/english.json";

const ContactPage = ({ language }) => {
  const texts = {
    french,
    spanish,
    english,
  }[language];

  const [submitStatus, setSubmitStatus] = useState("idle");

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      message: "",
      company: "",
    },
    validate: (values) => {
      const errors = {};

      if (!values.name.trim()) {
        errors.name = texts["error-name"] || "Required";
      } else if (values.name.trim().length < 2) {
        errors.name = texts["error-name-short"] || "Too short";
      }

      if (!values.email.trim()) {
        errors.email = texts["error-email"] || "Required";
      } else if (
        !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email.trim())
      ) {
        errors.email = texts["error-email-invalid"] || "Invalid email";
      }

      if (!values.message.trim()) {
        errors.message = texts["error-message"] || "Required";
      }

      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      if (values.company) {
        setSubmitStatus("success");
        resetForm();
        return;
      }

      setSubmitStatus("sending");

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: values.name.trim(),
            email: values.email.trim(),
            message: values.message.trim(),
            company: values.company.trim(),
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to send message");
        }

        setSubmitStatus("success");
        resetForm();
      } catch (error) {
        console.error("Contact form submission failed", error);
        setSubmitStatus("error");
      }
    },
  });

  const isNameValid = formik.touched.name && !formik.errors.name;
  const isNameInvalid = formik.touched.name && Boolean(formik.errors.name);

  const isEmailValid = formik.touched.email && !formik.errors.email;
  const isEmailInvalid = formik.touched.email && Boolean(formik.errors.email);

  return (
    <section id="contact" className="contact">
      <div className="contact-container">
        <h1 className="contact-title">{texts["contact-title"]}</h1>

        <div className="form-box">
          <form onSubmit={formik.handleSubmit} autoComplete="on" noValidate>
            <div className="input-container">
              <input
                type="text"
                id="name"
                placeholder={texts["placeholder-name"]}
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="inputs"
              />
              {isNameValid && <i className="fa-solid fa-check icon-ok"></i>}
              {isNameInvalid && <i className="fa-solid fa-xmark icon-error"></i>}
              {isNameInvalid && (
                <p className="error-text">{formik.errors.name}</p>
              )}
            </div>

            <div className="input-container">
              <input
                type="email"
                id="email"
                placeholder={texts["placeholder-email"]}
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="inputs"
              />
              {isEmailValid && <i className="fa-solid fa-check icon-ok"></i>}
              {isEmailInvalid && <i className="fa-solid fa-xmark icon-error"></i>}
              {isEmailInvalid && (
                <p className="error-text">{formik.errors.email}</p>
              )}
            </div>

            <div className="input-container">
              <textarea
                id="text"
                placeholder={texts["placeholder-text"]}
                name="message"
                value={formik.values.message}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                cols="30"
                rows="10"
                spellCheck="true"
                className="inputs"
              ></textarea>
              {formik.touched.message && formik.errors.message && (
                <p className="error-text">{formik.errors.message}</p>
              )}
            </div>

            <input
              type="text"
              name="company"
              value={formik.values.company}
              onChange={formik.handleChange}
              tabIndex="-1"
              autoComplete="off"
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "-9999px",
                opacity: 0,
                pointerEvents: "none",
              }}
            />

            <div className="submit-container">
              <button
                type="submit"
                className="submit-btn"
                disabled={formik.isSubmitting || submitStatus === "sending"}
              >
                {submitStatus === "sending"
                  ? texts["sending"] || "..."
                  : texts["submit"]}
              </button>
            </div>

            {submitStatus === "success" && (
              <p className="submit-feedback success">
                {texts["submit-success"]}
              </p>
            )}

            {submitStatus === "error" && (
              <p className="submit-feedback error">
                {texts["submit-error"]}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;