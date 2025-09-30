import './App.css'
import { useState, useEffect } from 'react'
import citiesData from './cities.json'

function App() {
  const [submitting, setSubmitting] = useState(false)
  const [submitTime, setSubmitTime] = useState(null)
  const [savedName, setSavedName] = useState(localStorage.getItem('saved_name') || 'Человек')
  const [cities, setCities] = useState([]);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [email, setEmail] = useState('')
  const [agreement, setAgreement] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const filtered = citiesData.filter(city => Number(city.population) > 50000).sort((a, b) => a.city.localeCompare(b.name))

    setCities(filtered)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {}

    if (!/^[А-Яа-я]{2,}$/.test(name)) newErrors.name = 'Введите корректное имя'
    if (!city) newErrors.city = 'Выберите город'
    if (!/^[a-zA-Z]{6,}$/.test(password)) newErrors.password = 'Пароль минимум 6 латинских букв'
    if (password !== password2) newErrors.password2 = 'Пароли не совпадают'
    let formattedPhone = phone.replace(/\D/g, ''); // оставляем только цифры
    if (formattedPhone && !formattedPhone.startsWith('7')) formattedPhone = '7' + formattedPhone;
    if (formattedPhone.length > 11) formattedPhone = formattedPhone.slice(0, 11);
    if (formattedPhone && !/^\+7\d{10}$/.test('+' + formattedPhone)) {
      newErrors.phone = 'Неверный формат телефона';
    }
    if (agreement && !/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Введите корректный email'

    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)

    const formData = {
      name,
      city,
      password,
      phone: formattedPhone ? '+' + formattedPhone : null,
      email: email || null,
      agreement
    }
    try {
      await fetch('/api/form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      console.log('Форма отправлена: ', formData)

      const now = new Date()
      setSubmitTime(now)

      setSavedName(name)

      localStorage.setItem('saved_name', name)

      setName('');
      setCity('');
      setPassword('');
      setPassword2('');
      setPhone('');
      setEmail('');
      setAgreement(false);
      alert('Форма отправлена(в консоли подробности)')
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <main>
        <h1 className="greeting">Здравствуйте, <span>{savedName}</span></h1>
        <div className="row">
          <p>Имя<span className="red_star">*</span></p>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder='Введите имя'></input>
          {errors.name && <div className='error-message'>{errors.name}</div>}
        </div>

        <div className="row">
          <p>Ваш город<span className="red_star">*</span></p>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">Выберите город</option>
            {cities.map((c) => (
              <option key={c.city} value={c.city}>
                {c.city}
              </option>
            ))}
          </select>
          {errors.city && <div className='error-message'>{errors.city}</div>}
        </div>

        <hr></hr>

        <div className="row">
          <p>Пароль<span className="red_star">*</span></p>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Введите пароль"></input>
          {errors.password && <div className='error-message'>{errors.password}</div>}
        </div>

        <div className="row">
          <p>Пароль еще раз<span className="red_star">*</span></p>
          <input value={password2} onChange={e => setPassword2(e.target.value)} type="password" placeholder="Повторите пароль"></input>
          {errors.password2 && <div className='error-message'>{errors.password2}</div>}
        </div>

        <hr></hr>

        <div className="row">
          <p>Номер телефона</p>
          <input value={phone} onChange={e => {
            let digits = e.target.value.replace(/\D/g, '')

            if (digits && !digits.startsWith('7')) digits = '7' + digits

            if (digits.length > 11) digits = digits.slice(0, 11)

            setPhone(digits ? "+" + digits : '')
          }} placeholder='+7 (***) ***-**-**'></input>
          {errors.phone && <div className='error-message'>{errors.phone}</div>}
        </div>

        <div className="row">
          <p>Электронная почта<span className="red_star">*</span></p>
          <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Введите почту"></input>
          {errors.email && <div className='error-message'>{errors.email}</div>}
        </div>

        <div className="checkbox-row">
          <p>Я согласен</p>
          <div className="checkbox-container">
            <input type="checkbox" checked={agreement} onChange={e => setAgreement(e.target.checked)} id="agreement"></input>
            <span>принимать актуальную информацию на емейл</span>
          </div>
        </div>

        <div className="button-container">
          <button className="submit-button" onClick={handleSubmit} disabled={submitting}>Изменить</button>
          {submitTime && <span className='last-change'>Последние изменения {submitTime.toLocaleString()}</span>}
        </div>

      </main>
    </>
  )
}

export default App
