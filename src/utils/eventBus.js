import mitt from 'mitt';
const bus = mitt();
const eventBus = mitt()
export default bus;
export {eventBus}