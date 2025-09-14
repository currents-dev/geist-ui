import '@testing-library/jest-dom/extend-expect'
import enzyme from 'enzyme'
/**
 * Using community adapter for React 18+ support
 * https://github.com/enzymejs/enzyme/issues/2429
 */
import Adapter from '@cfaester/enzyme-adapter-react-18'

enzyme.configure({ adapter: new Adapter() })
