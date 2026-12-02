import React from 'react';

export default function CollegeHeader() {
  return (
    <header className="college-header">
      <h2 className="college-header__name">JAMAL MOHAMED COLLEGE</h2>
      <p className="college-header__status">( AUTONOMOUS )</p>
      <div className="college-header__city-row">
        <span className="college-header__line" aria-hidden="true" />
        <p className="college-header__city">TIRUCHIRAPPALLI</p>
        <span className="college-header__line" aria-hidden="true" />
      </div>
    </header>
  );
}
